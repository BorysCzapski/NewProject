defmodule PolskiMaturaWeb.QuizLive do
  use PolskiMaturaWeb, :live_view

  alias PolskiMatura.Lektury

  def mount(_params, _session, socket), do: {:ok, socket}

  def handle_params(params, _uri, socket) do
    {:noreply, socket |> assign(:slug, params["lektura"]) |> start()}
  end

  def handle_event("odpowiedz", %{"i" => i}, %{assigns: %{wybrane: nil}} = socket) do
    i = String.to_integer(i)
    q = Enum.at(socket.assigns.pytania, socket.assigns.idx)
    wynik = if i == q.poprawna, do: socket.assigns.wynik + 1, else: socket.assigns.wynik
    {:noreply, assign(socket, wybrane: i, wynik: wynik)}
  end

  def handle_event("odpowiedz", _, socket), do: {:noreply, socket}

  def handle_event("dalej", _, socket) do
    {:noreply, assign(socket, idx: socket.assigns.idx + 1, wybrane: nil)}
  end

  def handle_event("restart", _, socket), do: {:noreply, start(socket)}

  defp start(socket) do
    {tytul, pytania} =
      case socket.assigns.live_action do
        :tresc -> {"Quiz z treści lektur", Lektury.quiz_tresc(socket.assigns.slug)}
        :motywy -> {"Quiz z motywów", Lektury.quiz_motyw(10)}
      end

    assign(socket, page_title: tytul, tytul: tytul, pytania: pytania, idx: 0, wybrane: nil, wynik: 0)
  end

  def render(assigns) do
    assigns = assign(assigns, :q, Enum.at(assigns.pytania, assigns.idx))

    ~H"""
    <Layouts.app flash={@flash}>
      <h1 class="text-3xl font-bold">{@tytul}</h1>

      <p :if={@pytania == []} class="text-base-content/70">Brak pytań do wyświetlenia.</p>

      <div :if={@q} class="space-y-4">
        <p class="text-sm text-base-content/70">
          Pytanie {@idx + 1} z {length(@pytania)} · poprawne: {@wynik}
          <span :if={Map.get(@q, :lektura)}> · {@q.lektura}</span>
        </p>
        <h2 class="text-xl font-semibold">{@q.pytanie}</h2>

        <div class="grid gap-2">
          <button
            :for={{odp, i} <- Enum.with_index(@q.odpowiedzi)}
            phx-click="odpowiedz"
            phx-value-i={i}
            disabled={@wybrane != nil}
            class={[
              "btn btn-block justify-start text-left h-auto py-3 normal-case",
              @wybrane != nil && i == @q.poprawna && "btn-success",
              @wybrane == i && i != @q.poprawna && "btn-error"
            ]}
          >
            {odp}
          </button>
        </div>

        <p :if={@wybrane != nil && Map.get(@q, :wyjasnienie)} class="rounded-box bg-base-200 p-3 text-sm">
          {@q.wyjasnienie}
        </p>

        <button :if={@wybrane != nil} phx-click="dalej" class="btn btn-primary">
          {if @idx + 1 < length(@pytania), do: "Dalej", else: "Zobacz wynik"}
        </button>
      </div>

      <div :if={@pytania != [] && !@q} class="space-y-4 text-center">
        <p class="text-2xl font-bold">Wynik: {@wynik} / {length(@pytania)}</p>
        <button phx-click="restart" class="btn btn-primary">Jeszcze raz</button>
      </div>
    </Layouts.app>
    """
  end
end
