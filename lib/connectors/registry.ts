import type { ConnectorDefinition, ConnectorRegistry } from "./types";

// Development: GitHub, GitLab, Bitbucket
const github: ConnectorDefinition = {
  id: "github",
  name: "GitHub",
  description: "Synchronisez vos dépôts, commits, pull requests et issues GitHub.",
  category: "development",
  color: "#ffffff",
  logoEmoji: "🐙",
  developer: "GitHub, Inc.",
  websiteUrl: "https://github.com",
  documentationUrl: "https://docs.github.com/en/rest",
  connectionTypes: ["oauth2", "api_key"],
  oauth: {
    authorizeUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    scopes: "repo user read:org",
    clientIdEnv: "GITHUB_OAUTH_CLIENT_ID",
    clientSecretEnv: "GITHUB_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_issue", name: "Créer une issue", description: "Ouvre une nouvelle issue sur un dépôt.", fields: [
      { key: "repo", label: "Dépôt (owner/repo)", type: "text", required: true, placeholder: "acme/api" },
      { key: "title", label: "Titre", type: "text", required: true },
      { key: "body", label: "Description", type: "textarea" },
    ]},
    { id: "create_pr", name: "Créer une pull request", description: "Ouvre une PR d'une branche vers une autre.", fields: [
      { key: "repo", label: "Dépôt", type: "text", required: true },
      { key: "head", label: "Branche source", type: "text", required: true },
      { key: "base", label: "Branche cible", type: "text", required: true },
      { key: "title", label: "Titre", type: "text", required: true },
    ]},
    { id: "add_comment", name: "Ajouter un commentaire", description: "Commente une issue ou PR.", fields: [
      { key: "repo", label: "Dépôt", type: "text", required: true },
      { key: "issue_number", label: "Numéro", type: "number", required: true },
      { key: "body", label: "Commentaire", type: "textarea", required: true },
    ]},
  ],
  events: [
    { id: "new_commit", name: "Nouveau commit", description: "Se déclenche à chaque nouveau commit.", fields: [
      { key: "repo", label: "Dépôt", type: "text" },
    ]},
    { id: "new_pull_request", name: "Nouvelle pull request", description: "Se déclenche à l'ouverture d'une PR." },
    { id: "new_issue", name: "Nouvelle issue", description: "Se déclenche à l'ouverture d'une issue." },
    { id: "new_release", name: "Nouvelle release", description: "Se déclenche à la publication d'une release." },
  ],
  featured: true,
};

const gitlab: ConnectorDefinition = {
  id: "gitlab",
  name: "GitLab",
  description: "Connectez vos projets, pipelines et merge requests GitLab.",
  category: "development",
  color: "#fc6d26",
  logoEmoji: "🦊",
  developer: "GitLab B.V.",
  websiteUrl: "https://gitlab.com",
  documentationUrl: "https://docs.gitlab.com/ee/api/",
  connectionTypes: ["oauth2", "api_key"],
  oauth: {
    authorizeUrl: "https://gitlab.com/oauth/authorize",
    tokenUrl: "https://gitlab.com/oauth/token",
    scopes: "read_user api read_repository",
    clientIdEnv: "GITLAB_OAUTH_CLIENT_ID",
    clientSecretEnv: "GITLAB_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_issue", name: "Créer une issue", description: "Ouvre une issue GitLab.", fields: [
      { key: "project_id", label: "ID du projet", type: "number", required: true },
      { key: "title", label: "Titre", type: "text", required: true },
    ]},
    { id: "trigger_pipeline", name: "Déclencher un pipeline", description: "Lance un pipeline CI/CD.", fields: [
      { key: "project_id", label: "ID du projet", type: "number", required: true },
      { key: "ref", label: "Réf (branche)", type: "text", required: true },
    ]},
  ],
  events: [
    { id: "new_commit", name: "Nouveau commit", description: "Se déclenche à chaque push." },
    { id: "pipeline_status", name: "Statut de pipeline", description: "Se déclenche au changement de statut d'un pipeline." },
    { id: "new_merge_request", name: "Nouvelle merge request", description: "Se déclenche à l'ouverture d'une MR." },
  ],
};

const bitbucket: ConnectorDefinition = {
  id: "bitbucket",
  name: "Bitbucket",
  description: "Gérez vos dépôts Bitbucket, pulls et pipelines.",
  category: "development",
  color: "#2684ff",
  logoEmoji: "🪣",
  developer: "Atlassian",
  websiteUrl: "https://bitbucket.org",
  documentationUrl: "https://developer.atlassian.com/cloud/bitbucket/rest/",
  connectionTypes: ["oauth2", "api_key"],
  oauth: {
    authorizeUrl: "https://bitbucket.org/site/oauth2/authorize",
    tokenUrl: "https://bitbucket.org/site/oauth2/access_token",
    scopes: "repository:write issue:write",
    clientIdEnv: "BITBUCKET_OAUTH_CLIENT_ID",
    clientSecretEnv: "BITBUCKET_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_issue", name: "Créer une issue", description: "Ouvre une issue Bitbucket.", fields: [
      { key: "repo", label: "Dépôt (workspace/slug)", type: "text", required: true },
      { key: "title", label: "Titre", type: "text", required: true },
    ]},
    { id: "trigger_pipeline", name: "Déclencher un pipeline", description: "Lance un pipeline Bitbucket Pipelines." },
  ],
  events: [
    { id: "new_commit", name: "Nouveau commit", description: "Se déclenche à chaque push." },
    { id: "pull_request_created", name: "Nouvelle pull request", description: "Se déclenche à l'ouverture d'une PR." },
  ],
};

// Google suite
const googleAccount: ConnectorDefinition = {
  id: "google_account",
  name: "Google Account",
  description: "Connexion Google de base pour accéder aux services Google.",
  category: "google",
  color: "#4285f4",
  logoEmoji: "🔵",
  developer: "Google LLC",
  websiteUrl: "https://google.com",
  documentationUrl: "https://developers.google.com/identity/protocols/oauth2",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: "openid email profile",
    clientIdEnv: "GOOGLE_OAUTH_CLIENT_ID",
    clientSecretEnv: "GOOGLE_OAUTH_CLIENT_SECRET",
  },
  actions: [],
  events: [
    { id: "login", name: "Connexion", description: "Se déclenche à la connexion Google." },
  ],
  featured: true,
};

const gmail: ConnectorDefinition = {
  id: "gmail",
  name: "Gmail",
  description: "Lisez, envoyez et répondez à vos emails Gmail automatiquement.",
  category: "google",
  color: "#ea4335",
  logoEmoji: "✉️",
  developer: "Google LLC",
  websiteUrl: "https://mail.google.com",
  documentationUrl: "https://developers.google.com/gmail/api",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: "https://www.googleapis.com/auth/gmail.modify https://www.googleapis.com/auth/gmail.send",
    clientIdEnv: "GOOGLE_OAUTH_CLIENT_ID",
    clientSecretEnv: "GOOGLE_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "send_email", name: "Envoyer un email", description: "Envoie un email via Gmail.", fields: [
      { key: "to", label: "Destinataire", type: "text", required: true, placeholder: "user@example.com" },
      { key: "subject", label: "Sujet", type: "text", required: true },
      { key: "body", label: "Corps", type: "textarea", required: true },
    ]},
    { id: "reply", name: "Répondre à un email", description: "Répond à un thread existant.", fields: [
      { key: "thread_id", label: "ID du thread", type: "text", required: true },
      { key: "body", label: "Corps", type: "textarea", required: true },
    ]},
  ],
  events: [
    { id: "new_email", name: "Nouvel email", description: "Se déclenche à la réception d'un email." },
  ],
  featured: true,
};

const googleDrive: ConnectorDefinition = {
  id: "google_drive",
  name: "Google Drive",
  description: "Surveillez et synchronisez vos fichiers Google Drive.",
  category: "google",
  color: "#0f9d58",
  logoEmoji: "📁",
  developer: "Google LLC",
  websiteUrl: "https://drive.google.com",
  documentationUrl: "https://developers.google.com/drive",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: "https://www.googleapis.com/auth/drive",
    clientIdEnv: "GOOGLE_OAUTH_CLIENT_ID",
    clientSecretEnv: "GOOGLE_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "upload_file", name: "Téléverser un fichier", description: "Téléverse un fichier sur Drive.", fields: [
      { key: "name", label: "Nom du fichier", type: "text", required: true },
      { key: "content", label: "Contenu", type: "textarea" },
    ]},
    { id: "create_folder", name: "Créer un dossier", description: "Crée un dossier Drive.", fields: [
      { key: "name", label: "Nom du dossier", type: "text", required: true },
    ]},
  ],
  events: [
    { id: "new_file", name: "Nouveau fichier", description: "Se déclenche à l'ajout d'un fichier." },
    { id: "file_updated", name: "Fichier modifié", description: "Se déclenche à la modification d'un fichier." },
  ],
};

const googleCalendar: ConnectorDefinition = {
  id: "google_calendar",
  name: "Google Calendar",
  description: "Créez et surveillez vos événements Google Calendar.",
  category: "google",
  color: "#4285f4",
  logoEmoji: "📅",
  developer: "Google LLC",
  websiteUrl: "https://calendar.google.com",
  documentationUrl: "https://developers.google.com/calendar",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: "https://www.googleapis.com/auth/calendar",
    clientIdEnv: "GOOGLE_OAUTH_CLIENT_ID",
    clientSecretEnv: "GOOGLE_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_event", name: "Créer un événement", description: "Ajoute un événement au calendrier.", fields: [
      { key: "summary", label: "Titre", type: "text", required: true },
      { key: "start", label: "Début (ISO)", type: "text", required: true },
      { key: "end", label: "Fin (ISO)", type: "text", required: true },
    ]},
  ],
  events: [
    { id: "new_event", name: "Nouvel événement", description: "Se déclenche à la création d'un événement." },
    { id: "event_starting", name: "Événement imminent", description: "Se déclenche avant le début d'un événement." },
  ],
};

const googleSheets: ConnectorDefinition = {
  id: "google_sheets",
  name: "Google Sheets",
  description: "Lisez et écrivez dans vos feuilles Google Sheets.",
  category: "google",
  color: "#0f9d58",
  logoEmoji: "📊",
  developer: "Google LLC",
  websiteUrl: "https://sheets.google.com",
  documentationUrl: "https://developers.google.com/sheets",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: "https://www.googleapis.com/auth/spreadsheets",
    clientIdEnv: "GOOGLE_OAUTH_CLIENT_ID",
    clientSecretEnv: "GOOGLE_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "append_row", name: "Ajouter une ligne", description: "Ajoute une ligne à une feuille.", fields: [
      { key: "spreadsheet_id", label: "ID de la feuille", type: "text", required: true },
      { key: "range", label: "Plage", type: "text", required: true, placeholder: "Feuille1!A:Z" },
      { key: "values", label: "Valeurs (JSON)", type: "textarea", required: true },
    ]},
    { id: "update_cell", name: "Mettre à jour une cellule", description: "Met à jour une cellule précise." },
  ],
  events: [
    { id: "row_added", name: "Ligne ajoutée", description: "Se déclenche à l'ajout d'une ligne." },
  ],
};

const youtube: ConnectorDefinition = {
  id: "youtube",
  name: "YouTube",
  description: "Surveillez vos vidéos YouTube et statistiques de chaîne.",
  category: "google",
  color: "#ff0000",
  logoEmoji: "▶️",
  developer: "Google LLC",
  websiteUrl: "https://youtube.com",
  documentationUrl: "https://developers.google.com/youtube",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: "https://www.googleapis.com/auth/youtube",
    clientIdEnv: "GOOGLE_OAUTH_CLIENT_ID",
    clientSecretEnv: "GOOGLE_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "upload_video", name: "Téléverser une vidéo", description: "Téléverse une vidéo sur YouTube." },
    { id: "add_playlist", name: "Ajouter à une playlist", description: "Ajoute une vidéo à une playlist." },
  ],
  events: [
    { id: "new_video", name: "Nouvelle vidéo", description: "Se déclenche à la publication d'une vidéo." },
    { id: "new_subscriber", name: "Nouvel abonné", description: "Se déclenche à un nouvel abonnement." },
  ],
  featured: true,
};

// Social
const twitter: ConnectorDefinition = {
  id: "twitter",
  name: "X (Twitter)",
  description: "Publiez des tweets et surveillez les mentions X.",
  category: "social",
  color: "#1d9bf0",
  logoEmoji: "🐦",
  developer: "X Corp",
  websiteUrl: "https://x.com",
  documentationUrl: "https://developer.x.com",
  connectionTypes: ["oauth2", "api_key"],
  oauth: {
    authorizeUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    scopes: "tweet.read tweet.write users.read",
    clientIdEnv: "TWITTER_OAUTH_CLIENT_ID",
    clientSecretEnv: "TWITTER_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "post_tweet", name: "Publier un tweet", description: "Publie un nouveau tweet.", fields: [
      { key: "text", label: "Texte", type: "textarea", required: true },
    ]},
    { id: "reply_tweet", name: "Répondre à un tweet", description: "Répond à un tweet existant." },
  ],
  events: [
    { id: "new_mention", name: "Nouvelle mention", description: "Se déclenche quand vous êtes mentionné." },
    { id: "new_follower", name: "Nouvel abonné", description: "Se déclenche à un nouvel abonné." },
  ],
  featured: true,
};

const facebook: ConnectorDefinition = {
  id: "facebook",
  name: "Facebook / Meta",
  description: "Gérez vos pages Facebook et publications Meta.",
  category: "social",
  color: "#1877f2",
  logoEmoji: "👍",
  developer: "Meta Platforms",
  websiteUrl: "https://facebook.com",
  documentationUrl: "https://developers.facebook.com",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://www.facebook.com/v19.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v19.0/oauth/access_token",
    scopes: "pages_manage_posts pages_read_engagement",
    clientIdEnv: "FACEBOOK_OAUTH_CLIENT_ID",
    clientSecretEnv: "FACEBOOK_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_post", name: "Créer une publication", description: "Publie sur une page Facebook.", fields: [
      { key: "page_id", label: "ID de la page", type: "text", required: true },
      { key: "message", label: "Message", type: "textarea", required: true },
    ]},
  ],
  events: [
    { id: "new_post", name: "Nouvelle publication", description: "Se déclenche à une nouvelle publication." },
    { id: "new_comment", name: "Nouveau commentaire", description: "Se déclenche à un commentaire." },
  ],
};

const instagram: ConnectorDefinition = {
  id: "instagram",
  name: "Instagram",
  description: "Publiez et analysez votre contenu Instagram.",
  category: "social",
  color: "#e1306c",
  logoEmoji: "📷",
  developer: "Meta Platforms",
  websiteUrl: "https://instagram.com",
  documentationUrl: "https://developers.facebook.com/docs/instagram-api",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://api.instagram.com/oauth/authorize",
    tokenUrl: "https://api.instagram.com/oauth/access_token",
    scopes: "user_profile user_media",
    clientIdEnv: "INSTAGRAM_OAUTH_CLIENT_ID",
    clientSecretEnv: "INSTAGRAM_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_media", name: "Créer un média", description: "Publie un média Instagram." },
  ],
  events: [
    { id: "new_media", name: "Nouveau média", description: "Se déclenche à une nouvelle publication." },
  ],
};

const linkedin: ConnectorDefinition = {
  id: "linkedin",
  name: "LinkedIn",
  description: "Publiez sur LinkedIn et gérez votre réseau professionnel.",
  category: "social",
  color: "#0a66c2",
  logoEmoji: "💼",
  developer: "LinkedIn Corporation",
  websiteUrl: "https://linkedin.com",
  documentationUrl: "https://learn.microsoft.com/linkedin",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    scopes: "w_member_social r_organization_social",
    clientIdEnv: "LINKEDIN_OAUTH_CLIENT_ID",
    clientSecretEnv: "LINKEDIN_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_post", name: "Créer une publication", description: "Publie sur votre fil LinkedIn.", fields: [
      { key: "text", label: "Texte", type: "textarea", required: true },
    ]},
  ],
  events: [
    { id: "new_connection", name: "Nouvelle connexion", description: "Se déclenche à une nouvelle connexion." },
  ],
};

const tiktok: ConnectorDefinition = {
  id: "tiktok",
  name: "TikTok",
  description: "Publiez des vidéos et suivez vos statistiques TikTok.",
  category: "social",
  color: "#010101",
  logoEmoji: "🎵",
  developer: "TikTok Pte. Ltd.",
  websiteUrl: "https://tiktok.com",
  documentationUrl: "https://developers.tiktok.com",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://www.tiktok.com/v2/auth/authorize/",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    scopes: "user.info.basic video.publish",
    clientIdEnv: "TIKTOK_OAUTH_CLIENT_ID",
    clientSecretEnv: "TIKTOK_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "upload_video", name: "Téléverser une vidéo", description: "Publie une vidéo TikTok." },
  ],
  events: [
    { id: "new_video", name: "Nouvelle vidéo", description: "Se déclenche à la publication d'une vidéo." },
  ],
};

// Communication
const slack: ConnectorDefinition = {
  id: "slack",
  name: "Slack",
  description: "Envoyez des messages et surveillez les canaux Slack.",
  category: "communication",
  color: "#4a154b",
  logoEmoji: "💬",
  developer: "Slack Technologies",
  websiteUrl: "https://slack.com",
  documentationUrl: "https://api.slack.com",
  connectionTypes: ["oauth2", "webhook"],
  oauth: {
    authorizeUrl: "https://slack.com/oauth/v2/authorize",
    tokenUrl: "https://slack.com/api/oauth.v2.access",
    scopes: "chat:write channels:read",
    clientIdEnv: "SLACK_OAUTH_CLIENT_ID",
    clientSecretEnv: "SLACK_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "send_message", name: "Envoyer un message", description: "Envoie un message dans un canal.", fields: [
      { key: "channel", label: "Canal", type: "text", required: true, placeholder: "#general" },
      { key: "text", label: "Message", type: "textarea", required: true },
    ]},
  ],
  events: [
    { id: "new_message", name: "Nouveau message", description: "Se déclenche à un nouveau message." },
    { id: "new_mention", name: "Nouvelle mention", description: "Se déclenche à une mention @vous." },
  ],
  featured: true,
};

const discord: ConnectorDefinition = {
  id: "discord",
  name: "Discord",
  description: "Publiez dans vos serveurs et canaux Discord.",
  category: "communication",
  color: "#5865f2",
  logoEmoji: "🎮",
  developer: "Discord Inc.",
  websiteUrl: "https://discord.com",
  documentationUrl: "https://discord.com/developers/docs",
  connectionTypes: ["oauth2", "webhook"],
  oauth: {
    authorizeUrl: "https://discord.com/api/oauth2/authorize",
    tokenUrl: "https://discord.com/api/oauth2/token",
    scopes: "identify bot",
    clientIdEnv: "DISCORD_OAUTH_CLIENT_ID",
    clientSecretEnv: "DISCORD_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "send_message", name: "Envoyer un message", description: "Envoie un message dans un canal.", fields: [
      { key: "channel_id", label: "ID du canal", type: "text", required: true },
      { key: "content", label: "Message", type: "textarea", required: true },
    ]},
  ],
  events: [
    { id: "new_message", name: "Nouveau message", description: "Se déclenche à un nouveau message." },
  ],
};

const teams: ConnectorDefinition = {
  id: "microsoft_teams",
  name: "Microsoft Teams",
  description: "Envoyez des notifications et gérez vos canaux Teams.",
  category: "communication",
  color: "#5059c9",
  logoEmoji: "👥",
  developer: "Microsoft",
  websiteUrl: "https://teams.microsoft.com",
  documentationUrl: "https://learn.microsoft.com/graph/teams-concept-overview",
  connectionTypes: ["oauth2", "webhook"],
  oauth: {
    authorizeUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
    tokenUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    scopes: "ChannelMessage.Send Team.ReadBasic.All",
    clientIdEnv: "MICROSOFT_OAUTH_CLIENT_ID",
    clientSecretEnv: "MICROSOFT_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "send_message", name: "Envoyer un message", description: "Envoie un message dans un canal Teams.", fields: [
      { key: "team_id", label: "ID de l'équipe", type: "text", required: true },
      { key: "channel_id", label: "ID du canal", type: "text", required: true },
      { key: "content", label: "Message", type: "textarea", required: true },
    ]},
  ],
  events: [
    { id: "new_message", name: "Nouveau message", description: "Se déclenche à un nouveau message de canal." },
  ],
};

// Productivity
const notion: ConnectorDefinition = {
  id: "notion",
  name: "Notion",
  description: "Créez des pages et bases de données dans vos espaces Notion.",
  category: "productivity",
  color: "#ffffff",
  logoEmoji: "📝",
  developer: "Notion Labs",
  websiteUrl: "https://notion.so",
  documentationUrl: "https://developers.notion.com",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://api.notion.com/v1/oauth/authorize",
    tokenUrl: "https://api.notion.com/v1/oauth/token",
    scopes: "",
    clientIdEnv: "NOTION_OAUTH_CLIENT_ID",
    clientSecretEnv: "NOTION_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_page", name: "Créer une page", description: "Ajoute une page à une base de données.", fields: [
      { key: "database_id", label: "ID de la base", type: "text", required: true },
      { key: "title", label: "Titre", type: "text", required: true },
    ]},
    { id: "append_block", name: "Ajouter du contenu", description: "Ajoute des blocs à une page." },
  ],
  events: [
    { id: "page_updated", name: "Page modifiée", description: "Se déclenche à la modification d'une page." },
  ],
  featured: true,
};

const trello: ConnectorDefinition = {
  id: "trello",
  name: "Trello",
  description: "Créez des cartes et gérez vos tableaux Trello.",
  category: "productivity",
  color: "#0079bf",
  logoEmoji: "📋",
  developer: "Atlassian",
  websiteUrl: "https://trello.com",
  documentationUrl: "https://developer.atlassian.com/cloud/trello",
  connectionTypes: ["oauth2", "api_key"],
  oauth: {
    authorizeUrl: "https://trello.com/1/authorize",
    tokenUrl: "https://trello.com/1/OAuthGetAccessToken",
    scopes: "read write",
    clientIdEnv: "TRELLO_OAUTH_CLIENT_ID",
    clientSecretEnv: "TRELLO_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_card", name: "Créer une carte", description: "Ajoute une carte à une liste.", fields: [
      { key: "list_id", label: "ID de la liste", type: "text", required: true },
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "desc", label: "Description", type: "textarea" },
    ]},
  ],
  events: [
    { id: "new_card", name: "Nouvelle carte", description: "Se déclenche à la création d'une carte." },
  ],
};

const jira: ConnectorDefinition = {
  id: "jira",
  name: "Jira",
  description: "Créez des tickets et suivez vos projets Jira.",
  category: "productivity",
  color: "#0052cc",
  logoEmoji: "🎯",
  developer: "Atlassian",
  websiteUrl: "https://atlassian.com",
  documentationUrl: "https://developer.atlassian.com/cloud/jira",
  connectionTypes: ["oauth2", "api_key"],
  oauth: {
    authorizeUrl: "https://auth.atlassian.com/authorize",
    tokenUrl: "https://auth.atlassian.com/oauth/token",
    scopes: "read:jira-work write:jira-work",
    clientIdEnv: "JIRA_OAUTH_CLIENT_ID",
    clientSecretEnv: "JIRA_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_issue", name: "Créer un ticket", description: "Crée un ticket Jira.", fields: [
      { key: "project_key", label: "Clé du projet", type: "text", required: true },
      { key: "summary", label: "Résumé", type: "text", required: true },
    ]},
    { id: "transition_issue", name: "Changer le statut", description: "Change le statut d'un ticket." },
  ],
  events: [
    { id: "new_issue", name: "Nouveau ticket", description: "Se déclenche à la création d'un ticket." },
    { id: "issue_updated", name: "Ticket modifié", description: "Se déclenche à la modification d'un ticket." },
  ],
};

const asana: ConnectorDefinition = {
  id: "asana",
  name: "Asana",
  description: "Gérez vos tâches et projets Asana automatiquement.",
  category: "productivity",
  color: "#f06a6a",
  logoEmoji: "✅",
  developer: "Asana, Inc.",
  websiteUrl: "https://asana.com",
  documentationUrl: "https://developers.asana.com",
  connectionTypes: ["oauth2"],
  oauth: {
    authorizeUrl: "https://app.asana.com/-/oauth_authorize",
    tokenUrl: "https://app.asana.com/-/oauth_token",
    scopes: "default",
    clientIdEnv: "ASANA_OAUTH_CLIENT_ID",
    clientSecretEnv: "ASANA_OAUTH_CLIENT_SECRET",
  },
  actions: [
    { id: "create_task", name: "Créer une tâche", description: "Ajoute une tâche à un projet.", fields: [
      { key: "project_id", label: "ID du projet", type: "text", required: true },
      { key: "name", label: "Nom", type: "text", required: true },
    ]},
  ],
  events: [
    { id: "new_task", name: "Nouvelle tâche", description: "Se déclenche à la création d'une tâche." },
  ],
};

// Cloud
const aws: ConnectorDefinition = {
  id: "aws",
  name: "AWS",
  description: "Gérez vos ressources, fonctions Lambda et services AWS.",
  category: "cloud",
  color: "#ff9900",
  logoEmoji: "☁️",
  developer: "Amazon Web Services",
  websiteUrl: "https://aws.amazon.com",
  documentationUrl: "https://docs.aws.amazon.com",
  connectionTypes: ["api_key"],
  actions: [
    { id: "invoke_lambda", name: "Invoquer une Lambda", description: "Exécute une fonction Lambda.", fields: [
      { key: "function_name", label: "Nom de la fonction", type: "text", required: true },
      { key: "payload", label: "Payload (JSON)", type: "textarea" },
    ]},
    { id: "start_ec2", name: "Démarrer une instance EC2", description: "Démarre une instance EC2.", fields: [
      { key: "instance_id", label: "ID de l'instance", type: "text", required: true },
    ]},
  ],
  events: [
    { id: "cloudwatch_alarm", name: "Alarme CloudWatch", description: "Se déclenche au déclenchement d'une alarme." },
  ],
};

const cloudflare: ConnectorDefinition = {
  id: "cloudflare",
  name: "Cloudflare",
  description: "Gérez vos zones, DNS et règles Cloudflare.",
  category: "cloud",
  color: "#f38020",
  logoEmoji: "🌐",
  developer: "Cloudflare, Inc.",
  websiteUrl: "https://cloudflare.com",
  documentationUrl: "https://developers.cloudflare.com",
  connectionTypes: ["api_key"],
  actions: [
    { id: "purge_cache", name: "Vider le cache", description: "Vide le cache d'une zone.", fields: [
      { key: "zone_id", label: "ID de la zone", type: "text", required: true },
    ]},
    { id: "create_dns_record", name: "Créer un enregistrement DNS", description: "Ajoute un enregistrement DNS." },
  ],
  events: [
    { id: "firewall_event", name: "Événement pare-feu", description: "Se déclenche sur un événement WAF." },
  ],
};

const supabaseConnector: ConnectorDefinition = {
  id: "supabase",
  name: "Supabase",
  description: "Gérez vos projets Supabase, base de données et stockage.",
  category: "cloud",
  color: "#3ecf8e",
  logoEmoji: "⚡",
  developer: "Supabase, Inc.",
  websiteUrl: "https://supabase.com",
  documentationUrl: "https://supabase.com/docs",
  connectionTypes: ["api_key"],
  actions: [
    { id: "run_query", name: "Exécuter une requête", description: "Exécute une requête SQL.", fields: [
      { key: "query", label: "Requête SQL", type: "textarea", required: true },
    ]},
    { id: "create_user", name: "Créer un utilisateur", description: "Crée un utilisateur d'auth." },
  ],
  events: [
    { id: "new_row", name: "Nouvelle ligne", description: "Se déclenche à l'insertion d'une ligne." },
  ],
};

const neon: ConnectorDefinition = {
  id: "neon",
  name: "Neon",
  description: "Gérez vos branches et bases de données Neon Postgres.",
  category: "cloud",
  color: "#00e599",
  logoEmoji: "🟢",
  developer: "Neon, Inc.",
  websiteUrl: "https://neon.tech",
  documentationUrl: "https://neon.tech/docs",
  connectionTypes: ["api_key"],
  actions: [
    { id: "create_branch", name: "Créer une branche", description: "Crée une branche de base de données.", fields: [
      { key: "project_id", label: "ID du projet", type: "text", required: true },
      { key: "branch_name", label: "Nom de la branche", type: "text", required: true },
    ]},
    { id: "run_migration", name: "Exécuter une migration", description: "Applique une migration SQL." },
  ],
  events: [
    { id: "branch_created", name: "Branche créée", description: "Se déclenche à la création d'une branche." },
  ],
};

export const connectors = [
  github, gitlab, bitbucket,
  googleAccount, gmail, googleDrive, googleCalendar, googleSheets, youtube,
  twitter, facebook, instagram, linkedin, tiktok,
  slack, discord, teams,
  notion, trello, jira, asana,
  aws, cloudflare, supabaseConnector, neon,
] as const;

export const connectorMap: ConnectorRegistry = Object.fromEntries(
  connectors.map((c) => [c.id, c as ConnectorDefinition])
);
