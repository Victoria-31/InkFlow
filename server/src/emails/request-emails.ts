import type { Mail } from '../utils/mailer.js';

const APP_URL = process.env.APP_URL ?? 'http://localhost:5173';

type Recipient = { email: string; firstName: string };

function artistMessage(artistName: string, message: string) {
  if (!message) {
    return [];
  }
  return [`Le message de ${artistName} :`, `« ${message} »`, ''];
}

export function invitationEmail(to: Recipient, artistName: string, token: string, message: string): Mail {
  return {
    to: to.email,
    subject: `${artistName} donne suite à votre projet de tatouage`,
    text: [
      `Bonjour ${to.firstName},`,
      '',
      `${artistName} souhaite donner suite à votre projet et vous invite à échanger dans votre espace InkFlow.`,
      '',
      ...artistMessage(artistName, message),
      'Créez votre espace en choisissant votre mot de passe (lien valable 7 jours) :',
      `${APP_URL}/invite/${token}`,
      '',
      'À bientôt sur InkFlow',
    ].join('\n'),
  };
}

export function knownClientEmail(to: Recipient, artistName: string, message: string): Mail {
  return {
    to: to.email,
    subject: `${artistName} donne suite à votre projet de tatouage`,
    text: [
      `Bonjour ${to.firstName},`,
      '',
      `${artistName} souhaite donner suite à votre nouveau projet. Retrouvez-le dans votre espace InkFlow.`,
      '',
      ...artistMessage(artistName, message),
      'Connectez-vous :',
      `${APP_URL}/login`,
      '',
      'À bientôt sur InkFlow',
    ].join('\n'),
  };
}

export function declinedEmail(to: Recipient, artistName: string, message: string): Mail {
  return {
    to: to.email,
    subject: `Votre demande de tatouage auprès de ${artistName}`,
    text: [
      `Bonjour ${to.firstName},`,
      '',
      `${artistName} ne pourra pas donner suite à votre demande.`,
      '',
      ...artistMessage(artistName, message),
      'Merci pour votre confiance,',
      'InkFlow',
    ].join('\n'),
  };
}

export function newRequestEmail(to: Recipient, prospectName: string, projectId: number): Mail {
  return {
    to: to.email,
    subject: `Nouvelle demande de ${prospectName}`,
    text: [
      `Bonjour ${to.firstName},`,
      '',
      `${prospectName} vous a envoyé une demande de tatouage.`,
      '',
      'Consultez-la et répondez dans votre espace InkFlow :',
      `${APP_URL}/artist/requests/${projectId}`,
      '',
      'À bientôt sur InkFlow',
    ].join('\n'),
  };
}

export function newMessageEmail(to: Recipient, authorName: string, path: string): Mail {
  return {
    to: to.email,
    subject: `Nouveau message de ${authorName}`,
    text: [
      `Bonjour ${to.firstName},`,
      '',
      `${authorName} vous a écrit au sujet de votre projet de tatouage.`,
      '',
      'Lisez et répondez dans votre espace InkFlow :',
      `${APP_URL}${path}`,
      '',
      'À bientôt sur InkFlow',
    ].join('\n'),
  };
}
