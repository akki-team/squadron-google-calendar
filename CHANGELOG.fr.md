# Journal des modifications

## 0.4.0 · 2026-12-03

- 5 minutes avant une réunion qui a un lien visio, une bannière sous le header de Squadron l'affiche avec **Rejoindre** et **Google Agenda**, jusqu'à 10 minutes après son début. La notification système reste pour ceux qui coupent les bannières. Nécessite Squadron 0.77.
- **Ignorer** sur la bannière fait comme **Ignorer** dans la bande Prochaine, et **Rejoindre** comme **Ignorer complètement**.

## 0.3.1 · 2026-12-03

- Le bouton du bandeau affiche **1** au lieu de l'heure de votre prochaine réunion, que Squadron lisait comme un compteur de 9 : 5 minutes avant une réunion, puis à son début, avec une notification à chaque fois.
- **Ignorer** dans la bande Prochaine l'enlève jusqu'au début, **Ignorer complètement** pour toute la réunion depuis son ▾, et Rejoindre aussi.

## 0.3.0 · 2026-12-02

- **Agendas** trouve un collègue par son nom dans l'annuaire de l'entreprise, dès la saisie. Il faut l'API People et la permission `directory.readonly` sur votre client Google, puis une nouvelle connexion.
- Les personnes ajoutées dans **Agendas** ne sont plus gardées : elles partent quand vous quittez la page, et × les retire avant.

## 0.2.0 · 2026-12-02

- **Agendas**, dans la barre, affiche l'agenda d'autres personnes à côté du vôtre, chacun dans sa couleur : les agendas que vous suivez dans Google Agenda, ou toute personne ajoutée par son adresse e-mail. Un agenda partagé en disponibilités seules affiche des créneaux **Occupé**.
- Quand l'API Google Calendar est désactivée, la page et le test du compte donnent le lien de Google pour l'activer, et la page ouvre le guide de configuration depuis l'erreur.

## 0.1.0 · 2026-12-01

- Première version : la page Google Agenda dans le menu Extensions, votre semaine du lundi au vendredi ou un jour, pour un compte Google ou tous.
- Le bandeau Prochaine montre la prochaine réunion avec un lien Google Meet, Zoom ou Microsoft Teams, son compte à rebours et Rejoindre, qui l'ouvre dans votre navigateur.
- Cliquez une réunion pour voir son heure, son lien, qui vient et sa réponse, et sa description.
- Une réunion qui commence dans 5 minutes ou qui est en cours s'affiche dans l'Overview, et le bouton Extensions montre l'heure de la suivante.
- Une notification facultative 5 minutes avant une réunion ouvre la page dessus. Nécessite Squadron 0.72.
