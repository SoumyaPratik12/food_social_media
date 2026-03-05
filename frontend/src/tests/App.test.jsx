import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../services/api", () => {
  return {
    default: {
      get: vi.fn(async () => ({ data: [] })),
      post: vi.fn(async () => ({ data: {} })),
    },
  };
});

import App from "../App";

describe("App routing", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders home cooking utility layout", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/discover recipes and discover taste/i)).toBeInTheDocument();
      expect(screen.getByText(/featured dish of the day/i)).toBeInTheDocument();
    });
  });

  it("redirects unknown route to home", async () => {
    render(
      <MemoryRouter initialEntries={["/unknown"]}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/discover recipes and discover taste/i)).toBeInTheDocument();
      expect(screen.getByText(/featured dish of the day/i)).toBeInTheDocument();
    });
  });
});
