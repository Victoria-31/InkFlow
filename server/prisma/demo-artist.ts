import { PrismaClient, type Prisma } from '@prisma/client';
import { loginSchema } from '@inkflow/shared';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

const USERNAME = 'ren-demo';
const PASSWORD_MIN_LENGTH = 12;

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required');
  }
  const { email, password } = loginSchema.parse({
    email: process.env.DEMO_ARTIST_EMAIL,
    password: process.env.DEMO_ARTIST_PASSWORD,
  });
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new Error(`DEMO_ARTIST_PASSWORD must be at least ${PASSWORD_MIN_LENGTH} characters long`);
  }

  const specialties = ['Japonais', 'Blackwork'].map((name) => ({ tag: { connect: { name } } }));

  const account = {
    email,
    firstName: 'Ren',
    lastName: 'Matsuda',
    passwordHash: await hashPassword(password),
    role: 'ARTIST',
  } satisfies Prisma.AccountCreateInput;

  const profile = {
    city: 'Lyon',
    bio: 'Profil de démonstration : Ren est un tatoueur fictif et les demandes envoyées ici ne donnent lieu à aucun tatouage. Il présente le parcours InkFlow, de la première idée à la cicatrisation.',
    portrait: '/images/ren-atelier.jpg',
    workingSlots: ['TUE_PM', 'WED_PM', 'THU_PM', 'FRI_PM', 'SAT_AM', 'SAT_PM'],
  } satisfies Prisma.ArtistUpdateInput;

  await prisma.artist.upsert({
    where: { username: USERNAME },
    update: { ...profile, account: { update: account }, tags: { deleteMany: {}, create: specialties } },
    create: { ...profile, username: USERNAME, account: { create: account }, tags: { create: specialties } },
  });

  console.log(`Demo artist /${USERNAME} ready on ${new URL(databaseUrl).hostname}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
