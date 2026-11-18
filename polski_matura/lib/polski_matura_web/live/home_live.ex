defmodule PolskiMaturaWeb.HomeLive do
  use PolskiMaturaWeb, :live_view

  alias PolskiMatura.Lektury

  def mount(_params, _session, socket) do
    wszystkie = Lektury.all()

    {:ok,
     socket
     |> assign(:page_title, "Matura z polskiego")
     |> assign(:razem, length(wszystkie))
     |> assign(:gotowe, Enum.count(wszystkie, & &1.gotowa?))}
  end

  def render(assigns) do
    ~H"""
    <Layouts.app flash={@flash}>
      <div class="space-y-2">
        <h1 class="text-3xl font-bold">Matura z polskiego</h1>
        <p class="text-base-content/70">
          Lektury obowiązkowe zgodne z podstawą programową z 2024 r. Gotowych opracowań: {@gotowe} z {@razem}.
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <.link navigate={~p"/quiz/tresc"} class="card bg-base-200 hover:bg-base-300 transition">
          <div class="card-body">
            <h2 class="card-title">Quiz z treści</h2>
            <p>Sprawdź, czy pamiętasz, co dzieje się w lekturach.</p>
          </div>
        </.link>
        <.link navigate={~p"/quiz/motywy"} class="card bg-base-200 hover:bg-base-300 transition">
          <div class="card-body">
            <h2 class="card-title">Quiz z motywów</h2>
            <p>Połącz lektury z motywami, które w nich występują.</p>
          </div>
        </.link>
        <.link navigate={~p"/lektury"} class="card bg-base-200 hover:bg-base-300 transition">
          <div class="card-body">
            <h2 class="card-title">Opracowania</h2>
            <p>Streszczenie, motywy, zagadnienia i odpowiedzi na pytania ustne.</p>
          </div>
        </.link>
      </div>
    </Layouts.app>
    """
  end
end
