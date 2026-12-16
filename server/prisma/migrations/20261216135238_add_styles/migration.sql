INSERT INTO "tag" ("name")
VALUES ('Japonais'), ('Blackwork'), ('Fine line'), ('Réalisme'), ('Old school'), ('Néo-traditionnel')
ON CONFLICT ("name") DO NOTHING;
