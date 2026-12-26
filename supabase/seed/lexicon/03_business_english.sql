-- Wygenerowane przez scripts/build-lexicon-seed.mjs — nie edytuj ręcznie.
-- Talie „Business English: dział 5 / 6 / 7” (28 / 26 / 23 haseł).
-- Źródło: lexicon/business-texts-source.txt. Idempotentny.
begin;

insert into lexicon_decks (slug, title, description, kind, source_name, source_url, order_index)
values ('business-english-unit-5', 'Business English: dział 5', 'Sales Forecasts — słówka z definicjami', 'word',
  'Podręcznik Business English — dział 5', '', 3)
on conflict (slug) do nothing;

-- hasła z talii zbiorczej „słówka z tekstów” przechodzą do działu (ten sam id, więc postęp zostaje)
update lexicon_entries e
set deck_id = (select id from lexicon_decks where slug = 'business-english-unit-5'), rank = e.rank + 200000
where e.deck_id = (select id from lexicon_decks where slug = 'business-english-teksty')
  and e.term in ('sales forecast', 'volume', 'predict', 'expect', 'comparison', 'past sales', 'seasonal trend', 'estimate', 'factor', 'competition', 'contract', 'existing', 'pricing policy', 'conclude', 'current', 'largely', 'due to', 'release', 'demand', 'steady', 'above average', 'replacement parts', 'drop', 'decline', 'affect', 'outbid', 'advise', 'across the board');

update lexicon_entries set rank = rank + 100000
where deck_id = (select id from lexicon_decks where slug = 'business-english-unit-5');

insert into lexicon_entries (deck_id, rank, term, alternatives, translation_pl, definition_en, example, example_pl, enriched_at)
select d.id, v.rank, v.term, v.alternatives, v.translation_pl, v.definition_en, v.example, v.example_pl, now()
from lexicon_decks d
cross join (values
  (1, 'sales forecast', array[]::text[], 'prognoza sprzedaży', 'a calculation of how much a company expects to sell', 'This report presents our sales forecast for the fourth quarter.', 'Ten raport przedstawia naszą prognozę sprzedaży na czwarty kwartał.'),
  (2, 'volume', array['sales volume']::text[], 'wolumen, wielkość sprzedaży', 'the total amount of something that is sold or produced', 'We will increase total sales by 24% over the current volume.', 'Zwiększymy łączną sprzedaż o 24% w stosunku do obecnego wolumenu.'),
  (3, 'predict', array[]::text[], 'przewidywać', 'to say what you think will happen in the future', 'We predict the largest increase will come in the small engines division.', 'Przewidujemy największy wzrost w dziale małych silników.'),
  (4, 'expect', array[]::text[], 'spodziewać się', 'to think that something will probably happen', 'We expect sales of small motors to show above average increases.', 'Spodziewamy się ponadprzeciętnego wzrostu sprzedaży małych silników.'),
  (5, 'comparison', array[]::text[], 'porównanie', 'looking at two or more things to see how they are similar or different', 'Sales are higher in comparison with past sales.', 'Sprzedaż jest wyższa w porównaniu z poprzednią.'),
  (6, 'past sales', array[]::text[], 'dotychczasowa sprzedaż', 'the amount a company sold in earlier periods', 'We compare this quarter with past sales.', 'Porównujemy ten kwartał z dotychczasową sprzedażą.'),
  (7, 'seasonal trend', array[]::text[], 'trend sezonowy', 'a change that happens at the same time every year', 'The drop appears to be, in part, a seasonal trend.', 'Spadek wydaje się częściowo trendem sezonowym.'),
  (8, 'estimate', array[]::text[], 'szacować', 'to guess an amount or value using the information you have', 'We estimate a 25% decline for the fourth quarter.', 'Szacujemy 25% spadek w czwartym kwartale.'),
  (9, 'factor', array[]::text[], 'czynnik', 'one of the things that causes or influences a result', 'Another factor affecting the division is increasing competition.', 'Kolejnym czynnikiem wpływającym na dział jest rosnąca konkurencja.'),
  (10, 'competition', array[]::text[], 'konkurencja', 'a situation in which companies try to win the same customers', 'There is increasing competition with Dorsey Marine.', 'Konkurencja ze strony Dorsey Marine rośnie.'),
  (11, 'contract', array['contracts']::text[], 'kontrakt, umowa', 'a formal written agreement that is protected by law', 'They outbid us on several contracts.', 'Przebili nasze oferty przy kilku kontraktach.'),
  (12, 'existing', array[]::text[], 'obecny, dotychczasowy', 'present or being used now', 'Strong sales with our existing clients will support this division.', 'Silna sprzedaż wśród obecnych klientów wesprze ten dział.'),
  (13, 'pricing policy', array[]::text[], 'polityka cenowa', 'the rules a company follows when it sets prices', 'We advise a review of the company''s pricing policy.', 'Zalecamy przegląd polityki cenowej firmy.'),
  (14, 'conclude', array[]::text[], 'wywnioskować, stwierdzić', 'to decide that something is true after studying the facts', 'We conclude that the company will be able to increase sales.', 'Stwierdzamy, że firma będzie w stanie zwiększyć sprzedaż.'),
  (15, 'current', array[]::text[], 'obecny, bieżący', 'happening or existing now', 'Total sales will grow over the current volume.', 'Łączna sprzedaż wzrośnie ponad obecny poziom.'),
  (16, 'largely', array[]::text[], 'w dużej mierze', 'mostly; mainly', 'This is largely due to the recent release of the new engine.', 'To w dużej mierze zasługa niedawnej premiery nowego silnika.'),
  (17, 'due to', array[]::text[], 'z powodu, dzięki', 'because of', 'The increase is due to the new engine.', 'Wzrost wynika z nowego silnika.'),
  (18, 'release', array[]::text[], 'premiera, wprowadzenie na rynek', 'the act of making a new product available', 'The recent release of the MC-19 engine helped sales.', 'Niedawna premiera silnika MC-19 pomogła sprzedaży.'),
  (19, 'demand', array[]::text[], 'popyt', 'the desire of customers to buy a product', 'The engine remains in high demand.', 'Silnik nadal cieszy się dużym popytem.'),
  (20, 'steady', array[]::text[], 'stabilny', 'not changing much', 'Sales of other engines remain steady.', 'Sprzedaż pozostałych silników pozostaje stabilna.'),
  (21, 'above average', array['above-average']::text[], 'powyżej średniej', 'higher than the usual level', 'Replacement parts will show above average increases.', 'Części zamienne odnotują ponadprzeciętne wzrosty.'),
  (22, 'replacement parts', array[]::text[], 'części zamienne', 'new parts used instead of broken or old ones', 'We expect higher sales of replacement parts.', 'Spodziewamy się większej sprzedaży części zamiennych.'),
  (23, 'drop', array[]::text[], 'spadać', 'to become lower or less', 'Sales are likely to continue to drop.', 'Sprzedaż prawdopodobnie nadal będzie spadać.'),
  (24, 'decline', array[]::text[], 'spadek', 'a decrease in amount or quality', 'We estimate a 25% decline.', 'Szacujemy 25% spadek.'),
  (25, 'affect', array[]::text[], 'wpływać na', 'to cause a change in something', 'Competition is affecting the marine division.', 'Konkurencja wpływa na dział morski.'),
  (26, 'outbid', array[]::text[], 'przebić ofertę', 'to offer a better price than another company', 'They outbid us on several contracts.', 'Przebili nasze oferty przy kilku kontraktach.'),
  (27, 'advise', array[]::text[], 'doradzać, zalecać', 'to tell someone what you think they should do', 'We advise a review of the pricing policy.', 'Zalecamy przegląd polityki cenowej.'),
  (28, 'across the board', array[]::text[], 'we wszystkich obszarach', 'affecting everyone or everything', 'We should review prices across the board.', 'Powinniśmy przejrzeć ceny we wszystkich obszarach.')
) as v(rank, term, alternatives, translation_pl, definition_en, example, example_pl)
where d.slug = 'business-english-unit-5'
on conflict (deck_id, term) do update
  set rank = excluded.rank,
      alternatives = excluded.alternatives,
      translation_pl = excluded.translation_pl,
      definition_en = excluded.definition_en,
      example = excluded.example,
      example_pl = excluded.example_pl,
      enriched_at = coalesce(lexicon_entries.enriched_at, excluded.enriched_at);

insert into lexicon_decks (slug, title, description, kind, source_name, source_url, order_index)
values ('business-english-unit-6', 'Business English: dział 6', 'Controlling Operations — słówka z definicjami', 'word',
  'Podręcznik Business English — dział 6', '', 4)
on conflict (slug) do nothing;

-- hasła z talii zbiorczej „słówka z tekstów” przechodzą do działu (ten sam id, więc postęp zostaje)
update lexicon_entries e
set deck_id = (select id from lexicon_decks where slug = 'business-english-unit-6'), rank = e.rank + 200000
where e.deck_id = (select id from lexicon_decks where slug = 'business-english-teksty')
  and e.term in ('operations', 'control', 'efficiency', 'strategy', 'storage', 'just-in-time approach', 'minimize', 'inventory management', 'supply chain', 'quality control', 'strategic business unit', 'break-even point', 'review', 'regarding', 'raw materials', 'reduce', 'adopt', 'maintain', 'entail', 'thorough', 'dissatisfied', 'revise', 'complaint', 'primarily', 'manufacturer', 'substantially');

update lexicon_entries set rank = rank + 100000
where deck_id = (select id from lexicon_decks where slug = 'business-english-unit-6');

insert into lexicon_entries (deck_id, rank, term, alternatives, translation_pl, definition_en, example, example_pl, enriched_at)
select d.id, v.rank, v.term, v.alternatives, v.translation_pl, v.definition_en, v.example, v.example_pl, now()
from lexicon_decks d
cross join (values
  (1, 'operations', array[]::text[], 'działalność operacyjna', 'the everyday activities of a business', 'I have reviewed your operations.', 'Przejrzałem waszą działalność operacyjną.'),
  (2, 'control', array[]::text[], 'kontrola', 'the power to manage or direct something', 'You need better control over your operations.', 'Potrzebujecie lepszej kontroli nad działalnością.'),
  (3, 'efficiency', array[]::text[], 'wydajność', 'doing something well without wasting time, money or energy', 'My suggestions will increase efficiency.', 'Moje sugestie zwiększą wydajność.'),
  (4, 'strategy', array[]::text[], 'strategia', 'a plan for achieving a goal', 'You should change your strategy regarding raw materials.', 'Powinniście zmienić strategię dotyczącą surowców.'),
  (5, 'storage', array[]::text[], 'magazynowanie', 'keeping goods somewhere until they are needed', 'You spend 12% of your budget on storage.', 'Wydajecie 12% budżetu na magazynowanie.'),
  (6, 'just-in-time approach', array['just in time approach', 'just-in-time']::text[], 'podejście just-in-time (dostawy na czas)', 'getting materials only when they are needed for production', 'A just-in-time approach would reduce costs.', 'Podejście just-in-time obniżyłoby koszty.'),
  (7, 'minimize', array['minimise']::text[], 'zminimalizować', 'to make something as small as possible', 'That would minimize the space used for inventory.', 'To zminimalizowałoby miejsce na zapasy.'),
  (8, 'inventory management', array[]::text[], 'zarządzanie zapasami', 'controlling what goods are in stock and where they are', 'You need a new inventory management system.', 'Potrzebujecie nowego systemu zarządzania zapasami.'),
  (9, 'supply chain', array[]::text[], 'łańcuch dostaw', 'all the steps that move a product from materials to customer', 'You can see where each part is in the supply chain.', 'Widać, gdzie w łańcuchu dostaw jest każda część.'),
  (10, 'quality control', array[]::text[], 'kontrola jakości', 'checking that products meet the required standard', 'Your quality control process is pretty thorough.', 'Wasz proces kontroli jakości jest dość dokładny.'),
  (11, 'strategic business unit', array[]::text[], 'strategiczna jednostka biznesowa', 'a separate part of a company with its own products and goals', 'Start a strategic business unit for windmills.', 'Załóżcie strategiczną jednostkę biznesową od wiatraków.'),
  (12, 'break-even point', array['breakeven point', 'break even point']::text[], 'próg rentowności', 'the moment when income equals costs', 'The unit may take years to reach a break-even point.', 'Jednostka może latami dochodzić do progu rentowności.'),
  (13, 'review', array[]::text[], 'przejrzeć, przeanalizować', 'to examine something carefully to judge or improve it', 'After reviewing your operations, I have suggestions.', 'Po przejrzeniu waszej działalności mam sugestie.'),
  (14, 'regarding', array[]::text[], 'dotyczący, w sprawie', 'about; on the subject of', 'Change your strategy regarding raw materials.', 'Zmieńcie strategię dotyczącą surowców.'),
  (15, 'raw materials', array[]::text[], 'surowce', 'the basic materials used to make products', 'Keep fewer raw materials in storage.', 'Trzymajcie mniej surowców w magazynie.'),
  (16, 'reduce', array[]::text[], 'obniżyć, zmniejszyć', 'to make something smaller or less', 'You could reduce this cost by up to 90%.', 'Moglibyście obniżyć ten koszt nawet o 90%.'),
  (17, 'adopt', array[]::text[], 'przyjąć, wdrożyć', 'to start using a new method or idea', 'You could save money if you adopted this approach.', 'Moglibyście oszczędzić, wdrażając to podejście.'),
  (18, 'maintain', array[]::text[], 'utrzymywać', 'to keep something at the same level or in good condition', 'Space is used for maintaining inventory.', 'Miejsce służy do utrzymywania zapasów.'),
  (19, 'entail', array[]::text[], 'wiązać się z, wymagać', 'to involve something as a necessary part', 'This would entail a new system.', 'To wiązałoby się z nowym systemem.'),
  (20, 'thorough', array[]::text[], 'dokładny, gruntowny', 'careful and including every detail', 'The process is pretty thorough.', 'Proces jest dość dokładny.'),
  (21, 'dissatisfied', array[]::text[], 'niezadowolony', 'not happy or pleased with something', 'We got reports from dissatisfied customers.', 'Dostaliśmy skargi od niezadowolonych klientów.'),
  (22, 'revise', array[]::text[], 'zrewidować, poprawić', 'to change something in order to improve it', 'Revise your processes to prevent complaints.', 'Poprawcie procesy, by uniknąć skarg.'),
  (23, 'complaint', array[]::text[], 'skarga, reklamacja', 'a statement that you are not satisfied with something', 'We want to prevent similar future complaints.', 'Chcemy zapobiec podobnym skargom w przyszłości.'),
  (24, 'primarily', array[]::text[], 'przede wszystkim', 'mainly', 'Your business primarily supplies turbines.', 'Wasza firma dostarcza przede wszystkim turbiny.'),
  (25, 'manufacturer', array[]::text[], 'producent', 'a company that makes goods in large quantities', 'You supply windmill manufacturers.', 'Zaopatrujecie producentów wiatraków.'),
  (26, 'substantially', array[]::text[], 'znacząco', 'by a large amount', 'This could increase your profits substantially.', 'To mogłoby znacząco zwiększyć wasze zyski.')
) as v(rank, term, alternatives, translation_pl, definition_en, example, example_pl)
where d.slug = 'business-english-unit-6'
on conflict (deck_id, term) do update
  set rank = excluded.rank,
      alternatives = excluded.alternatives,
      translation_pl = excluded.translation_pl,
      definition_en = excluded.definition_en,
      example = excluded.example,
      example_pl = excluded.example_pl,
      enriched_at = coalesce(lexicon_entries.enriched_at, excluded.enriched_at);

insert into lexicon_decks (slug, title, description, kind, source_name, source_url, order_index)
values ('business-english-unit-7', 'Business English: dział 7', 'Business Relationships — słówka z definicjami', 'word',
  'Podręcznik Business English — dział 7', '', 5)
on conflict (slug) do nothing;

-- hasła z talii zbiorczej „słówka z tekstów” przechodzą do działu (ten sam id, więc postęp zostaje)
update lexicon_entries e
set deck_id = (select id from lexicon_decks where slug = 'business-english-unit-7'), rank = e.rank + 200000
where e.deck_id = (select id from lexicon_decks where slug = 'business-english-teksty')
  and e.term in ('takeover', 'bid', 'buyout', 'target', 'hostile takeover', 'tender offer', 'white knight', 'divestment', 'offer', 'friendly takeover', 'parent company', 'acquire', 'spokesperson', 'board of directors', 'object to', 'unethical', 'intention', 'majority', 'step in', 'hail', 'prevent', 'go bankrupt', 'aggressive');

update lexicon_entries set rank = rank + 100000
where deck_id = (select id from lexicon_decks where slug = 'business-english-unit-7');

insert into lexicon_entries (deck_id, rank, term, alternatives, translation_pl, definition_en, example, example_pl, enriched_at)
select d.id, v.rank, v.term, v.alternatives, v.translation_pl, v.definition_en, v.example, v.example_pl, now()
from lexicon_decks d
cross join (values
  (1, 'takeover', array[]::text[], 'przejęcie', 'when one company gets control of another', 'People were surprised at the takeover of an auto parts maker.', 'Przejęcie producenta części samochodowych zaskoczyło ludzi.'),
  (2, 'bid', array[]::text[], 'oferta kupna', 'an offer to pay a price for something, especially a company', 'The corporation made a successful bid for the buyout.', 'Korporacja złożyła zwycięską ofertę wykupu.'),
  (3, 'buyout', array[]::text[], 'wykup firmy', 'buying all or most of a company to control it', 'NexiCorp could not complete the buyout.', 'NexiCorp nie zdołał sfinalizować wykupu.'),
  (4, 'target', array[]::text[], 'cel przejęcia', 'a company that another company wants to buy', 'For months, WM was the target of another corporation.', 'Przez miesiące WM była celem innej korporacji.'),
  (5, 'hostile takeover', array[]::text[], 'wrogie przejęcie', 'a takeover that the company''s directors do not want', 'Managers planned to quit if the hostile takeover was successful.', 'Menedżerowie chcieli odejść, gdyby wrogie przejęcie się powiodło.'),
  (6, 'tender offer', array[]::text[], 'publiczne wezwanie do sprzedaży akcji', 'a public offer to buy shareholders'' shares at a set price', 'Neilson-Williams made its own tender offer.', 'Neilson-Williams złożyło własne wezwanie.'),
  (7, 'white knight', array[]::text[], 'biały rycerz', 'a friendly company that saves another from a hostile takeover', 'Many hailed the company as a white knight.', 'Wielu okrzyknęło firmę białym rycerzem.'),
  (8, 'divestment', array['divestiture']::text[], 'zbycie aktywów', 'selling part of a company or its assets', 'Officials announced plans for divestment.', 'Władze ogłosiły plany zbycia części firmy.'),
  (9, 'offer', array[]::text[], 'oferta', 'a statement that you are willing to pay or give something', 'Several larger corporations have made offers.', 'Kilka większych korporacji złożyło oferty.'),
  (10, 'friendly takeover', array['friendly take over']::text[], 'przyjazne przejęcie', 'a takeover that the company''s directors agree to', 'The board considers this a friendly takeover.', 'Zarząd uważa to za przyjazne przejęcie.'),
  (11, 'parent company', array[]::text[], 'spółka matka', 'a company that owns or controls another company', 'WM is pleased to accept its new parent company.', 'WM chętnie przyjmuje nową spółkę matkę.'),
  (12, 'acquire', array[]::text[], 'nabyć, przejąć', 'to buy or get something, especially a company', 'Neilson-Williams acquires Western Manufacturing.', 'Neilson-Williams przejmuje Western Manufacturing.'),
  (13, 'spokesperson', array[]::text[], 'rzecznik prasowy', 'a person who speaks officially for an organization', 'A spokesperson for WM commented on the deal.', 'Rzecznik WM skomentował transakcję.'),
  (14, 'board of directors', array[]::text[], 'zarząd, rada dyrektorów', 'the group of people who control a company', 'The board of directors objected to the offer.', 'Rada dyrektorów sprzeciwiła się ofercie.'),
  (15, 'object to', array[]::text[], 'sprzeciwiać się', 'to say that you disagree with something', 'They objected to unethical business practices.', 'Sprzeciwili się nieetycznym praktykom.'),
  (16, 'unethical', array[]::text[], 'nieetyczny', 'not morally acceptable', 'The board objected to NexiCorp''s unethical practices.', 'Zarząd sprzeciwił się nieetycznym praktykom NexiCorp.'),
  (17, 'intention', array[]::text[], 'zamiar', 'something that you plan to do', 'Managers announced intentions to quit.', 'Menedżerowie ogłosili zamiar odejścia.'),
  (18, 'majority', array[]::text[], 'większość', 'more than half of a group', 'The majority of the team wanted to quit.', 'Większość zespołu chciała odejść.'),
  (19, 'step in', array[]::text[], 'wkroczyć, interweniować', 'to get involved in order to help or stop something', 'Neilson-Williams stepped in and made its own offer.', 'Neilson-Williams wkroczyło i złożyło własną ofertę.'),
  (20, 'hail', array[]::text[], 'okrzyknąć', 'to praise someone publicly as something good', 'Many hailed them as a white knight.', 'Wielu okrzyknęło ich białym rycerzem.'),
  (21, 'prevent', array[]::text[], 'zapobiec', 'to stop something from happening', 'They wanted to prevent the company from going bankrupt.', 'Chcieli zapobiec bankructwu firmy.'),
  (22, 'go bankrupt', array[]::text[], 'zbankrutować', 'to be unable to pay your debts and have to close or restructure', 'The company was close to going bankrupt.', 'Firma była bliska bankructwa.'),
  (23, 'aggressive', array[]::text[], 'agresywny', 'very forceful in trying to get what you want', 'None of the offers were as aggressive.', 'Żadna oferta nie była tak agresywna.')
) as v(rank, term, alternatives, translation_pl, definition_en, example, example_pl)
where d.slug = 'business-english-unit-7'
on conflict (deck_id, term) do update
  set rank = excluded.rank,
      alternatives = excluded.alternatives,
      translation_pl = excluded.translation_pl,
      definition_en = excluded.definition_en,
      example = excluded.example,
      example_pl = excluded.example_pl,
      enriched_at = coalesce(lexicon_entries.enriched_at, excluded.enriched_at);

-- postęp ze starej talii 5–7 przechodzi na to samo słowo w dziale
update lexicon_progress p
set entry_id = n.id
from lexicon_entries o
join lexicon_decks od on od.id = o.deck_id and od.slug = 'business-english-5-7'
join lexicon_entries n on n.term = case o.term when 'contracts' then 'contract' else o.term end
join lexicon_decks nd on nd.id = n.deck_id and nd.slug like 'business-english-unit-%'
where p.entry_id = o.id
  and not exists (select 1 from lexicon_progress x where x.user_id = p.user_id and x.entry_id = n.id);

update lexicon_spelling_progress p
set entry_id = n.id
from lexicon_entries o
join lexicon_decks od on od.id = o.deck_id and od.slug = 'business-english-5-7'
join lexicon_entries n on n.term = case o.term when 'contracts' then 'contract' else o.term end
join lexicon_decks nd on nd.id = n.deck_id and nd.slug like 'business-english-unit-%'
where p.entry_id = o.id
  and not exists (select 1 from lexicon_spelling_progress x where x.user_id = p.user_id and x.entry_id = n.id);

update lexicon_recall_progress p
set entry_id = n.id
from lexicon_entries o
join lexicon_decks od on od.id = o.deck_id and od.slug = 'business-english-5-7'
join lexicon_entries n on n.term = case o.term when 'contracts' then 'contract' else o.term end
join lexicon_decks nd on nd.id = n.deck_id and nd.slug like 'business-english-unit-%'
where p.entry_id = o.id
  and not exists (select 1 from lexicon_recall_progress x where x.user_id = p.user_id and x.entry_id = n.id);

delete from lexicon_decks where slug in ('business-english-5-7', 'business-english-teksty');

commit;
