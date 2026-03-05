$base = "http://localhost:8010"
$pass = 0
$fail = 0

function Check($label, $condition, $detail = "") {
    if ($condition) {
        Write-Host "  PASS: $label $detail" -ForegroundColor Green
        $script:pass++
    } else {
        Write-Host "  FAIL: $label $detail" -ForegroundColor Red
        $script:fail++
    }
}

# ─────────────────────────────────────────────
Write-Host "`n=== 1. GET /health ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/health" -Method GET
Check "status=ok" ($r.status -eq "ok")

# ─────────────────────────────────────────────
Write-Host "`n=== 2. POST /register (User A - alice) ===" -ForegroundColor Cyan
$body = @{ username="chef_alice"; email="alice@test.com"; password="secret123"; bio="I love cooking" } | ConvertTo-Json
$r = Invoke-RestMethod -Uri "$base/register" -Method POST -ContentType "application/json" -Body $body
$tokenA = $r.access_token
$userIdA = $r.user.id
Check "status 201 / token present" ($tokenA -ne $null)
Check "username=chef_alice" ($r.user.username -eq "chef_alice")

# ─────────────────────────────────────────────
Write-Host "`n=== 3. POST /register (User B - bob) ===" -ForegroundColor Cyan
$body = @{ username="chef_bob"; email="bob@test.com"; password="secret456"; bio="Foodie" } | ConvertTo-Json
$r = Invoke-RestMethod -Uri "$base/register" -Method POST -ContentType "application/json" -Body $body
$tokenB = $r.access_token
$userIdB = $r.user.id
Check "token present" ($tokenB -ne $null)
Check "username=chef_bob" ($r.user.username -eq "chef_bob")

# ─────────────────────────────────────────────
Write-Host "`n=== 4. POST /register (duplicate email - expect error) ===" -ForegroundColor Cyan
try {
    $body = @{ username="chef_alice2"; email="alice@test.com"; password="secret123"; bio="dup" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/register" -Method POST -ContentType "application/json" -Body $body
    Check "duplicate email rejected" $false "(got 2xx, expected 4xx)"
} catch {
    $code = [int]$_.Exception.Response.StatusCode
    Check "duplicate email rejected" ($code -ge 400) "(HTTP $code)"
}

# ─────────────────────────────────────────────
Write-Host "`n=== 5. POST /login (happy path) ===" -ForegroundColor Cyan
$body = @{ email="alice@test.com"; password="secret123" } | ConvertTo-Json
$r = Invoke-RestMethod -Uri "$base/login" -Method POST -ContentType "application/json" -Body $body
Check "token present" ($r.access_token -ne $null)
Check "email matches" ($r.user.email -eq "alice@test.com")

# ─────────────────────────────────────────────
Write-Host "`n=== 6. POST /login (wrong password - expect 401) ===" -ForegroundColor Cyan
try {
    $body = @{ email="alice@test.com"; password="wrongpass" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/login" -Method POST -ContentType "application/json" -Body $body
    Check "wrong password rejected" $false "(got 2xx)"
} catch {
    $code = [int]$_.Exception.Response.StatusCode
    Check "wrong password rejected" ($code -eq 401) "(HTTP $code)"
}

# ─────────────────────────────────────────────
Write-Host "`n=== 7. POST /recipes (create recipe as Alice) ===" -ForegroundColor Cyan
$headers = @{ Authorization = "Bearer $tokenA" }

function Send-RecipeMultipart($token, $title, $desc, $ingredients, $steps) {
    $multipart = [System.Net.Http.MultipartFormDataContent]::new()
    $multipart.Add([System.Net.Http.StringContent]::new($title),       "title")
    $multipart.Add([System.Net.Http.StringContent]::new($desc),        "description")
    $multipart.Add([System.Net.Http.StringContent]::new($ingredients), "ingredients")
    $multipart.Add([System.Net.Http.StringContent]::new($steps),       "steps")
    # Minimal valid JPEG header bytes
    $imgBytes = [byte[]](0xFF,0xD8,0xFF,0xE0,0x00,0x10,0x4A,0x46,0x49,0x46,0x00,0x01)
    $imgContent = [System.Net.Http.ByteArrayContent]::new($imgBytes)
    $imgContent.Headers.ContentType = [System.Net.Http.Headers.MediaTypeHeaderValue]::new("image/jpeg")
    $multipart.Add($imgContent, "image", "recipe.jpg")

    $client = [System.Net.Http.HttpClient]::new()
    if ($token) {
        $client.DefaultRequestHeaders.Authorization =
            [System.Net.Http.Headers.AuthenticationHeaderValue]::new("Bearer", $token)
    }
    $resp = $client.PostAsync("$script:base/recipes", $multipart).GetAwaiter().GetResult()
    $body = $resp.Content.ReadAsStringAsync().GetAwaiter().GetResult()
    return [PSCustomObject]@{ StatusCode = [int]$resp.StatusCode; Body = ($body | ConvertFrom-Json -ErrorAction SilentlyContinue) }
}

$result = Send-RecipeMultipart $tokenA "Tomato Pasta" "Quick and easy pasta." '["tomato","pasta","olive oil"]' '["Boil pasta","Cook sauce","Mix and serve"]'
$recipeId = $result.Body.id
Check "recipe created (id present)" ($result.StatusCode -eq 201 -and $recipeId -ne $null)
Check "title=Tomato Pasta" ($result.Body.title -eq "Tomato Pasta")

# ─────────────────────────────────────────────
Write-Host "`n=== 8. POST /recipes (no auth - expect 401) ===" -ForegroundColor Cyan
$result2 = Send-RecipeMultipart $null "Unauth Recipe" "x" '["x"]' '["x"]'
Check "unauthenticated recipe rejected" ($result2.StatusCode -eq 401) "(HTTP $($result2.StatusCode))"

# ─────────────────────────────────────────────
Write-Host "`n=== 9. GET /recipes (list all) ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/recipes?page=1&page_size=10" -Method GET
Check "returns array" ($r -is [array])
Check "at least 1 recipe" ($r.Count -ge 1)
Check "first recipe has title" ($r[0].title -ne $null)

# ─────────────────────────────────────────────
Write-Host "`n=== 10. GET /recipes/{id} (single recipe) ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/recipes/$recipeId" -Method GET
Check "id matches" ($r.id -eq $recipeId)
Check "title=Tomato Pasta" ($r.title -eq "Tomato Pasta")
Check "ingredients present" ($r.ingredients -ne $null)
Check "steps present" ($r.steps -ne $null)

# ─────────────────────────────────────────────
Write-Host "`n=== 11. GET /recipes/{id} (non-existent - expect 404) ===" -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$base/recipes/99999" -Method GET
    Check "non-existent recipe 404" $false "(got 2xx)"
} catch {
    $code = [int]$_.Exception.Response.StatusCode
    Check "non-existent recipe 404" ($code -eq 404) "(HTTP $code)"
}

# ─────────────────────────────────────────────
Write-Host "`n=== 12. GET /feed ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/feed?page=1&page_size=10" -Method GET
Check "returns array" ($r -is [array])
Check "feed has recipe" ($r.Count -ge 1)
Check "feed recipe title correct" ($r[0].title -eq "Tomato Pasta")

# ─────────────────────────────────────────────
Write-Host "`n=== 13. POST /recipes/{id}/like (Alice likes her own recipe) ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/recipes/$recipeId/like" -Headers $headers -Method POST
Check "like_count=1" ($r.like_count -eq 1)

# ─────────────────────────────────────────────
Write-Host "`n=== 14. POST /recipes/{id}/like (idempotent - already liked) ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/recipes/$recipeId/like" -Headers $headers -Method POST
# API is idempotent: like_count stays at 1, message says "Recipe already liked"
Check "like_count stays at 1 (idempotent)" ($r.like_count -eq 1)
Check "message=already liked" ($r.message -eq "Recipe already liked")

# ─────────────────────────────────────────────
Write-Host "`n=== 15. POST /recipes/{id}/comment ===" -ForegroundColor Cyan
$body = @{ content = "Looks delicious!" } | ConvertTo-Json
$r = Invoke-RestMethod -Uri "$base/recipes/$recipeId/comment" -Method POST -Headers $headers -ContentType "application/json" -Body $body
Check "comment content matches" ($r.content -eq "Looks delicious!")

# ─────────────────────────────────────────────
Write-Host "`n=== 16. POST /recipes/{id}/comment (no auth - expect 401) ===" -ForegroundColor Cyan
try {
    $body = @{ content = "Unauth comment" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/recipes/$recipeId/comment" -Method POST -ContentType "application/json" -Body $body
    Check "unauthenticated comment rejected" $false "(got 2xx)"
} catch {
    $code = [int]$_.Exception.Response.StatusCode
    Check "unauthenticated comment rejected" ($code -eq 401) "(HTTP $code)"
}

# ─────────────────────────────────────────────
Write-Host "`n=== 17. POST /follow/{user_id} (Bob follows Alice) ===" -ForegroundColor Cyan
$headersB = @{ Authorization = "Bearer $tokenB" }
$r = Invoke-RestMethod -Uri "$base/follow/$userIdA" -Method POST -Headers $headersB
Check "follow response ok" ($r -ne $null)

# ─────────────────────────────────────────────
Write-Host "`n=== 18. POST /follow/{user_id} (follow again - idempotent/already following) ===" -ForegroundColor Cyan
$r2 = Invoke-RestMethod -Uri "$base/follow/$userIdA" -Method POST -Headers $headersB
# API returns 200 with a message when already following (idempotent design)
Check "double-follow handled gracefully" ($r2 -ne $null)

# ─────────────────────────────────────────────
Write-Host "`n=== 19. GET /users/{id} (Alice profile) ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/users/$userIdA" -Method GET
Check "username=chef_alice" ($r.username -eq "chef_alice")
Check "bio present" ($r.bio -ne $null)

# ─────────────────────────────────────────────
Write-Host "`n=== 20. GET /users/{id}/recipes ===" -ForegroundColor Cyan
$r = Invoke-RestMethod -Uri "$base/users/$userIdA/recipes" -Method GET
Check "returns array" ($r -is [array])
Check "Alice has 1 recipe" ($r.Count -eq 1)
Check "recipe title correct" ($r[0].title -eq "Tomato Pasta")

# ─────────────────────────────────────────────
Write-Host "`n=== 21. GET /users/{id} (non-existent - expect 404) ===" -ForegroundColor Cyan
try {
    Invoke-RestMethod -Uri "$base/users/99999" -Method GET
    Check "non-existent user 404" $false "(got 2xx)"
} catch {
    $code = [int]$_.Exception.Response.StatusCode
    Check "non-existent user 404" ($code -eq 404) "(HTTP $code)"
}

# ─────────────────────────────────────────────
Write-Host "`n============================================" -ForegroundColor Yellow
Write-Host "  RESULTS: $pass passed, $fail failed" -ForegroundColor $(if ($fail -eq 0) { "Green" } else { "Red" })
Write-Host "============================================`n" -ForegroundColor Yellow
