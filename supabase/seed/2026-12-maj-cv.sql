-- Mise à jour du contenu d'après le CV de décembre 2026 (projets GitHub, lab réseau, compétences).
-- À exécuter une fois dans Supabase : SQL Editor → New query → coller → Run.
-- Ré-exécutable sans créer de doublon. Les nouveaux projets et le lab sont publiés directement.

begin;

-- 1. Nouveaux projets (mis à jour s'ils existent déjà)
insert into public.projects (slug, title, summary, context, category, tech, github_url, live_url, status, year, featured, published, sort_order)
values ('s-clean', '{"fr":"S''Clean","en":"S''Clean"}'::jsonb, '{"fr":"Plateforme SaaS de réservation : parcours client en six étapes et back-office complet, avec contrôle des conflits de créneaux côté serveur.","en":"A booking SaaS platform: a six-step customer flow and a full back office, with server-side slot-conflict checks."}'::jsonb, '{"fr":"Prototype fonctionnel d''une plateforme de réservation de services. Le client choisit une formule, son véhicule, une date, un créneau et une adresse, puis confirme. Le back-office regroupe tableau de bord, calendrier, réservations, clients, véhicules, prestations, disponibilités, zones et notifications.\n\nAvant de confirmer, le serveur vérifie les horaires, la durée, les rendez-vous existants et le temps de déplacement entre deux interventions ; un index unique en base empêche les doublons exacts. L''espace client ne renvoie que les réservations de l''utilisateur connecté : le serveur ne fait jamais confiance à un identifiant envoyé par le navigateur.","en":"A working prototype of a service booking platform. Customers pick a package, their vehicle, a date, a time slot and an address, then confirm. The back office covers a dashboard, calendar, bookings, customers, vehicles, services, availability, zones and notifications.\n\nBefore confirming, the server checks opening hours, duration, existing appointments and travel time between jobs; a unique database index prevents exact duplicates. The customer area only returns the signed-in user''s bookings: the server never trusts an ID sent by the browser."}'::jsonb, 'Full-Stack', array['React', 'TypeScript', 'Express', 'tRPC', 'Drizzle', 'Supabase']::text[], 'https://github.com/TedYvan1/S-clean', null, 'in_progress', 2026, true, true, 10)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, context = excluded.context, category = excluded.category,
  tech = excluded.tech, github_url = excluded.github_url, live_url = excluded.live_url, status = excluded.status, year = excluded.year;

insert into public.projects (slug, title, summary, context, category, tech, github_url, live_url, status, year, featured, published, sort_order)
values ('choptaresi', '{"fr":"ChopTaResi","en":"ChopTaResi"}'::jsonb, '{"fr":"Application de gestion locative : résidences, appartements, locataires, paiements, charges, alertes et statistiques.","en":"A rental management app: residences, apartments, tenants, payments, charges, alerts and statistics."}'::jsonb, '{"fr":"Application web pour gérer des résidences : appartements, locataires, paiements, charges, alertes et statistiques, avec un tableau de bord.\n\nL''interface est en HTML, CSS et JavaScript. Une API REST en Node.js et Express, adossée à MySQL, gère les données ; l''authentification repose sur des mots de passe hachés (bcrypt) et des jetons JWT.","en":"A web app to manage residences: apartments, tenants, payments, charges, alerts and statistics, with a dashboard.\n\nThe interface is built in HTML, CSS and JavaScript. A REST API in Node.js and Express, backed by MySQL, handles the data; authentication relies on hashed passwords (bcrypt) and JWTs."}'::jsonb, 'Full-Stack', array['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express', 'MySQL', 'JWT']::text[], 'https://github.com/TedYvan1/ChopTaResiCI', 'https://tedyvan1.github.io/ChopTaResiCI/', 'done', 2026, false, true, 11)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, context = excluded.context, category = excluded.category,
  tech = excluded.tech, github_url = excluded.github_url, live_url = excluded.live_url, status = excluded.status, year = excluded.year;

insert into public.projects (slug, title, summary, context, category, tech, github_url, live_url, status, year, featured, published, sort_order)
values ('mml-shop', '{"fr":"MML Shop","en":"MML Shop"}'::jsonb, '{"fr":"Boutique e-commerce avec catalogue, collections et espace d''administration.","en":"An e-commerce store with a catalog, collections and an admin area."}'::jsonb, '{"fr":"Boutique en ligne : page d''accueil, catalogue, collections, page « À propos » et espace d''administration pour gérer les produits. Interface en React et TypeScript avec Tailwind CSS, données dans Supabase.","en":"An online store: home page, catalog, collections, an About page and an admin area to manage products. Interface in React and TypeScript with Tailwind CSS, data in Supabase."}'::jsonb, 'Web', array['React', 'TypeScript', 'Tailwind CSS', 'Supabase']::text[], 'https://github.com/TedYvan1/mml_final', null, 'done', 2026, false, true, 12)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, context = excluded.context, category = excluded.category,
  tech = excluded.tech, github_url = excluded.github_url, live_url = excluded.live_url, status = excluded.status, year = excluded.year;

insert into public.projects (slug, title, summary, context, category, tech, github_url, live_url, status, year, featured, published, sort_order)
values ('siyo', '{"fr":"SIYO — refonte de site vitrine","en":"SIYO — website redesign"}'::jsonb, '{"fr":"Proposition de refonte du site d''une entreprise d''hydraulique et de BTP, avec un décor 3D en WebGL, sans framework.","en":"A redesign proposal for a water engineering and construction company''s website, with a WebGL 3D backdrop and no framework."}'::jsonb, '{"fr":"Proposition de refonte du site de SIYO, entreprise d''hydraulique et de BTP : pages services (eau potable, forage, assainissement, construction, réhabilitation, VRD), présentation et contact.\n\nSite statique en HTML, CSS et JavaScript, sans framework ni dépendance à installer, avec un décor 3D en WebGL.","en":"A redesign proposal for SIYO, a water engineering and construction company: service pages (drinking water, drilling, sanitation, construction, renovation, utilities), about and contact.\n\nA static site in HTML, CSS and JavaScript, with no framework or dependencies to install, and a WebGL 3D backdrop."}'::jsonb, 'Web', array['HTML5', 'CSS3', 'JavaScript', 'WebGL']::text[], 'https://github.com/TedYvan1/NewSIYO', null, 'done', 2026, false, true, 13)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, context = excluded.context, category = excluded.category,
  tech = excluded.tech, github_url = excluded.github_url, live_url = excluded.live_url, status = excluded.status, year = excluded.year;

-- Lien en ligne du portfolio (si la fiche existe et n'en a pas)
update public.projects set live_url = 'https://portfolio-teddy-x.vercel.app' where slug = 'portfolio' and live_url is null;

-- 2. Lab réseau
insert into public.labs (slug, title, summary, body, platform, tools, done_on, published, sort_order)
values ('reseau-entreprise-segmente', '{"fr":"Réseau d''entreprise segmenté et sécurisé","en":"A segmented, secured company network"}'::jsonb, '{"fr":"Réseau de quatre départements : VLAN, routage inter-VLAN (Router-on-a-Stick), DHCP, SSH v2 et ACL, testé et documenté.","en":"A four-department network: VLANs, inter-VLAN routing (router-on-a-stick), DHCP, SSH v2 and ACLs, tested and documented."}'::jsonb, '{"fr":"Conception, configuration, sécurisation et dépannage du réseau local d''une entreprise de quatre départements, sous Cisco Packet Tracer.\n\nChaque département a son VLAN. Un routeur Cisco 2911 assure le routage inter-VLAN en Router-on-a-Stick (sous-interfaces 802.1Q) et distribue les adresses par DHCP (pools, plages exclues). Le commutateur Cisco 2960 relie les postes en ports access et le routeur par un trunk.\n\nSécurisation : enable secret, comptes locaux, accès distant en SSH v2 seulement et restreint par ACL, ports inutilisés désactivés et placés dans un VLAN parking, VLAN natif changé, DTP coupé, bannière légale.\n\nValidation par les commandes show et par des tests positifs et négatifs ; les incidents rencontrés et leur résolution sont documentés.","en":"Design, configuration, hardening and troubleshooting of the local network of a four-department company, in Cisco Packet Tracer.\n\nEach department has its own VLAN. A Cisco 2911 router handles inter-VLAN routing as a router-on-a-stick (802.1Q subinterfaces) and hands out addresses via DHCP (pools, excluded ranges). The Cisco 2960 switch connects hosts on access ports and the router over a trunk.\n\nHardening: enable secret, local accounts, remote access over SSH v2 only and restricted by ACL, unused ports shut down and moved to a parking VLAN, native VLAN changed, DTP disabled, legal banner.\n\nValidated with show commands and positive and negative tests; the incidents encountered and how they were fixed are documented."}'::jsonb, 'Cisco Packet Tracer', array['VLAN', '802.1Q', 'Router-on-a-Stick', 'DHCP', 'SSH v2', 'ACL']::text[], '2026-12-16', true, 0)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, body = excluded.body,
  platform = excluded.platform, tools = excluded.tools, done_on = excluded.done_on;

-- 3. Compétences : catégorie Réseaux (créée si absente, juste avant Sécurité), puis ajouts sans doublon
insert into public.skill_categories (name, sort_order)
select '{"fr":"Réseaux","en":"Networking"}'::jsonb,
  coalesce((select sort_order from public.skill_categories where name->>'fr' = 'Sécurité' limit 1), 99) - 1
where not exists (select 1 from public.skill_categories where name->>'fr' = 'Réseaux');

insert into public.skills (category_id, name, level, sort_order)
select c.id, 'TypeScript', 2, 1 from public.skill_categories c where c.name->>'fr' = 'Frontend'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'TypeScript') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'Next.js', 1, 2 from public.skill_categories c where c.name->>'fr' = 'Frontend'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'Next.js') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'Tailwind CSS', 2, 3 from public.skill_categories c where c.name->>'fr' = 'Frontend'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'Tailwind CSS') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'tRPC', 1, 3 from public.skill_categories c where c.name->>'fr' = 'Backend'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'tRPC') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'Drizzle ORM', 1, 2 from public.skill_categories c where c.name->>'fr' = 'Bases de données'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'Drizzle ORM') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'VLAN & routage inter-VLAN', 2, 0 from public.skill_categories c where c.name->>'fr' = 'Réseaux'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'VLAN & routage inter-VLAN') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'DHCP', 2, 1 from public.skill_categories c where c.name->>'fr' = 'Réseaux'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'DHCP') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'SSH & ACL', 1, 2 from public.skill_categories c where c.name->>'fr' = 'Réseaux'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'SSH & ACL') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'Cisco Packet Tracer', 2, 3 from public.skill_categories c where c.name->>'fr' = 'Réseaux'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'Cisco Packet Tracer') limit 1;
insert into public.skills (category_id, name, level, sort_order)
select c.id, 'Durcissement réseau', 1, 3 from public.skill_categories c where c.name->>'fr' = 'Sécurité'
  and not exists (select 1 from public.skills s where s.category_id = c.id and s.name = 'Durcissement réseau') limit 1;

commit;
