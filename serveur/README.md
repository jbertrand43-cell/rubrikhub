# Notifications de Rubrik'Hub

Petit serveur gratuit (Cloudflare Workers) qui retient les téléphones abonnés et les prévient quand l'édition du matin est en ligne. Il ne garde que l'adresse technique de notification et les heures choisies : ni nom, ni e-mail, ni adresse IP.

Si le rappel du soir ou une heure tardive le matin est activé, il retient aussi le dernier jour d'ouverture, la dernière édition vue, la série en cours et le joker. Tout est effacé quand on désactive. Sa configuration est dans `wrangler.jsonc`, à la racine.

Suivi anonyme (`/suivi`) : le nombre d'ouvertures et de téléphones par jour. Le téléphone dit seulement « j'ouvre » et « c'est la première fois aujourd'hui ». Aucun identifiant n'est envoyé ni gardé.
