defmodule PolskiMatura.Lektury do
  @moduledoc """
  Lista lektur obowiązkowych (podstawa programowa z 2024 r.) i ich treści.

  Lista pochodzi z komunikatu CKE. Treść każdej lektury leży w osobnym pliku
  `priv/lektury/<slug>.exs`, który zwraca mapę z kluczami:

    * `:epoka` - epoka literacka
    * `:streszczenie` - lista akapitów
    * `:motywy` - lista `%{nazwa: ..., opis: ...}`
    * `:zagadnienia` - lista `%{tytul: ..., opis: ...}`
    * `:pytania_ustne` - lista `%{pytanie: ..., odpowiedz: ...}`
    * `:quiz` - lista `%{pytanie: ..., odpowiedzi: [...], poprawna: indeks}`

  Lektura bez pliku jest widoczna na liście jako "w przygotowaniu".
  """

  @lista [
    # Zakres podstawowy
    {"biblia", "Biblia", "Księgi Rodzaju, Hioba, Koheleta, Psalmów, Apokalipsa św. Jana (fragmenty)", :podstawowy},
    {"mitologia", "Jan Parandowski", "Mitologia, cz. I Grecja", :podstawowy},
    {"iliada", "Homer", "Iliada (fragmenty)", :podstawowy},
    {"antygona", "Sofokles", "Antygona", :podstawowy},
    {"lament-swietokrzyski", "Anonim", "Lament świętokrzyski (fragmenty)", :podstawowy},
    {"rozmowa-mistrza-polikarpa", "Anonim", "Rozmowa Mistrza Polikarpa ze Śmiercią (fragmenty)", :podstawowy},
    {"piesn-o-rolandzie", "Anonim", "Pieśń o Rolandzie (fragmenty)", :podstawowy},
    {"makbet", "William Szekspir", "Makbet", :podstawowy},
    {"skapiec", "Molier", "Skąpiec", :podstawowy},
    {"satyry", "Ignacy Krasicki", "Wybrana satyra", :podstawowy},
    {"ballady", "Adam Mickiewicz", "Wybrane ballady, w tym Romantyczność", :podstawowy},
    {"dziady-iii", "Adam Mickiewicz", "Dziady cz. III", :podstawowy},
    {"lalka", "Bolesław Prus", "Lalka", :podstawowy},
    {"potop", "Henryk Sienkiewicz", "Potop (fragmenty)", :podstawowy},
    {"zbrodnia-i-kara", "Fiodor Dostojewski", "Zbrodnia i kara", :podstawowy},
    {"wesele", "Stanisław Wyspiański", "Wesele", :podstawowy},
    {"chlopi", "Władysław Stanisław Reymont", "Chłopi (fragmenty)", :podstawowy},
    {"przedwiosnie", "Stefan Żeromski", "Przedwiośnie", :podstawowy},
    {"ferdydurke", "Witold Gombrowicz", "Ferdydurke (fragmenty)", :podstawowy},
    {"prosze-panstwa-do-gazu", "Tadeusz Borowski", "Proszę państwa do gazu", :podstawowy},
    {"inny-swiat", "Gustaw Herling-Grudziński", "Inny świat (fragmenty)", :podstawowy},
    {"zdazyc-przed-panem-bogiem", "Hanna Krall", "Zdążyć przed Panem Bogiem", :podstawowy},
    {"dzuma", "Albert Camus", "Dżuma", :podstawowy},
    {"rok-1984", "George Orwell", "Rok 1984", :podstawowy},
    {"tango", "Sławomir Mrożek", "Tango", :podstawowy},
    {"gora-edek", "Marek Nowakowski", "Górą „Edek” (z tomu Prawo prerii)", :podstawowy},
    {"miejsce", "Andrzej Stasiuk", "Miejsce (z tomu Opowieści galicyjskie)", :podstawowy},
    {"profesor-andrews", "Olga Tokarczuk", "Profesor Andrews w Warszawie (z tomu Gra na wielu bębenkach)", :podstawowy},
    {"podroze-z-herodotem", "Ryszard Kapuściński", "Podróże z Herodotem (fragmenty)", :podstawowy},

    # Ponadto z zakresu szkoły podstawowej
    {"bajki", "Ignacy Krasicki", "Bajki", :szkola_podstawowa},
    {"dziady-ii", "Adam Mickiewicz", "Dziady cz. II", :szkola_podstawowa},
    {"pan-tadeusz", "Adam Mickiewicz", "Pan Tadeusz (księgi I, II, IV, X, XI, XII)", :szkola_podstawowa},
    {"zemsta", "Aleksander Fredro", "Zemsta", :szkola_podstawowa},
    {"balladyna", "Juliusz Słowacki", "Balladyna", :szkola_podstawowa},

    # Zakres rozszerzony
    {"odyseja", "Homer", "Odyseja (fragmenty)", :rozszerzony},
    {"boska-komedia", "Dante Alighieri", "Boska Komedia (fragmenty)", :rozszerzony},
    {"treny", "Jan Kochanowski", "Treny (jako cykl poetycki)", :rozszerzony},
    {"hamlet", "William Szekspir", "Hamlet", :rozszerzony},
    {"kordian", "Juliusz Słowacki", "Kordian", :rozszerzony}
  ]

  @zakresy [
    podstawowy: "Zakres podstawowy",
    szkola_podstawowa: "Z zakresu szkoły podstawowej",
    rozszerzony: "Zakres rozszerzony"
  ]

  def zakresy, do: @zakresy

  @doc "Wszystkie lektury, razem z treścią, jeśli plik istnieje."
  def all, do: Enum.map(@lista, &build/1)

  def get(slug), do: Enum.find(all(), &(&1.slug == slug))

  @doc "Lektury, które mają już przygotowaną treść."
  def gotowe, do: Enum.filter(all(), & &1.gotowa?)

  @doc "Wszystkie pytania quizu z treści; opcjonalnie tylko z jednej lektury."
  def quiz_tresc(slug \\ nil) do
    gotowe()
    |> Enum.filter(&(is_nil(slug) or &1.slug == slug))
    |> Enum.flat_map(fn l ->
      Enum.map(l.quiz, fn q ->
        q
        |> Map.put(:lektura, l.tytul)
        |> shuffle_answers()
      end)
    end)
    |> Enum.shuffle()
  end

  @doc """
  Pytania quizu o motywy. Dwa typy: "który motyw występuje w lekturze X" oraz
  "w której lekturze występuje motyw Y". Zawsze jedna poprawna odpowiedź.
  """
  def quiz_motyw(liczba \\ 10) do
    lektury = gotowe()

    pary =
      for l <- lektury, m <- l.motywy, do: {l, m}

    pary
    |> Enum.shuffle()
    |> Enum.take(liczba)
    |> Enum.map(fn {l, m} ->
      if :rand.uniform(2) == 1, do: pytanie_o_motyw(l, m, lektury), else: pytanie_o_lekture(l, m, lektury)
    end)
    |> Enum.reject(&is_nil/1)
  end

  defp pytanie_o_motyw(lektura, motyw, lektury) do
    nazwy_lektury = MapSet.new(lektura.motywy, &norm(&1.nazwa))

    zle =
      lektury
      |> Enum.flat_map(& &1.motywy)
      |> Enum.map(& &1.nazwa)
      |> Enum.uniq_by(&norm/1)
      |> Enum.reject(&MapSet.member?(nazwy_lektury, norm(&1)))
      |> Enum.take_random(3)

    if length(zle) >= 2 do
      %{
        pytanie: "Który z motywów występuje w lekturze „#{lektura.tytul}”?",
        odpowiedzi: Enum.shuffle([motyw.nazwa | zle]),
        poprawna_tekst: motyw.nazwa,
        wyjasnienie: motyw.opis
      }
      |> finalize()
    end
  end

  defp pytanie_o_lekture(lektura, motyw, lektury) do
    zle =
      lektury
      |> Enum.reject(fn l -> Enum.any?(l.motywy, &(norm(&1.nazwa) == norm(motyw.nazwa))) end)
      |> Enum.map(& &1.tytul)
      |> Enum.take_random(3)

    if length(zle) >= 2 do
      %{
        pytanie: "W której lekturze występuje motyw: #{motyw.nazwa}?",
        odpowiedzi: Enum.shuffle([lektura.tytul | zle]),
        poprawna_tekst: lektura.tytul,
        wyjasnienie: motyw.opis
      }
      |> finalize()
    end
  end

  defp finalize(%{odpowiedzi: odp, poprawna_tekst: tekst} = q) do
    q |> Map.put(:poprawna, Enum.find_index(odp, &(&1 == tekst))) |> Map.delete(:poprawna_tekst)
  end

  defp shuffle_answers(%{odpowiedzi: odp, poprawna: idx} = q) do
    tekst = Enum.at(odp, idx)
    nowe = Enum.shuffle(odp)
    %{q | odpowiedzi: nowe, poprawna: Enum.find_index(nowe, &(&1 == tekst))}
  end

  defp norm(s), do: s |> String.downcase() |> String.trim()

  defp build({slug, autor, tytul, zakres}) do
    baza = %{
      slug: slug,
      autor: autor,
      tytul: tytul,
      zakres: zakres,
      epoka: nil,
      streszczenie: [],
      motywy: [],
      zagadnienia: [],
      pytania_ustne: [],
      quiz: [],
      gotowa?: false
    }

    path = Application.app_dir(:polski_matura, "priv/lektury/#{slug}.exs")

    if File.exists?(path) do
      {tresc, _} = Code.eval_file(path)
      baza |> Map.merge(tresc) |> Map.put(:gotowa?, true)
    else
      baza
    end
  end
end
