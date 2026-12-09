import { MigrationInterface, QueryRunner } from 'typeorm'

export class RemoveNomeFantagazzetta1796825787160 implements MigrationInterface {
  name = 'RemoveNomeFantagazzetta1796825787160'

  private readonly ruoli = ['p', 'd', 'c', 'a']

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const ruolo of this.ruoli) {
      await queryRunner.query(this.getRefreshFunction(ruolo, false))
    }

    await queryRunner.query(
      `ALTER TABLE public."giocatore" DROP COLUMN IF EXISTS "nome_fanta_gazzetta"`,
    )

    for (const ruolo of this.ruoli) {
      await queryRunner.query(
        `ALTER TABLE public."stats_${ruolo}" DROP COLUMN IF EXISTS "nomefantagazzetta"`,
      )
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE public."giocatore" ADD COLUMN IF NOT EXISTS "nome_fanta_gazzetta" character varying(500)`,
    )

    for (const ruolo of this.ruoli) {
      await queryRunner.query(
        `ALTER TABLE public."stats_${ruolo}" ADD COLUMN IF NOT EXISTS "nomefantagazzetta" character varying(500)`,
      )
      await queryRunner.query(this.getRefreshFunction(ruolo, true))
    }
  }

  private getRefreshFunction(ruolo: string, includeNomeFantagazzetta: boolean) {
    const nomeFantagazzettaColumn = includeNomeFantagazzetta
      ? 'nomefantagazzetta, '
      : ''
    const nomeFantagazzettaSelect = includeNomeFantagazzetta
      ? 'g."nome_fanta_gazzetta", '
      : ''
    const nomeFantagazzettaGroupBy = includeNomeFantagazzetta
      ? 'g."nome_fanta_gazzetta", '
      : ''

    return `CREATE OR REPLACE FUNCTION public.sp_refreshstats_${ruolo}(
      p_ruolo character varying,
      p_stagione character varying
    )
    RETURNS void
    LANGUAGE plpgsql
    COST 100
    VOLATILE PARALLEL UNSAFE
    AS $BODY$
    BEGIN
      TRUNCATE TABLE public."stats_${ruolo}";

      INSERT INTO public."stats_${ruolo}" (
        media, mediabonus, golfatti, golsubiti, ammonizioni, espulsioni,
        assist, giocate, ruolo, nome, ${nomeFantagazzettaColumn}idgiocatore,
        maglia, squadra_serie_a, squadra, id_squadra
      )
      SELECT
        ROUND(AVG(v.voto), 2) AS media,
        ROUND(AVG(v.voto + v.assist + v.ammonizione + v.espulsione + v.gol + v."altriBonus"), 2) AS mediabonus,
        SUM(v.gol / 3) AS golfatti,
        -SUM(v.gol) AS golsubiti,
        SUM(v.ammonizione / -0.5) AS ammonizioni,
        SUM(v.espulsione / -1) AS espulsioni,
        SUM(v.assist) AS assist,
        COUNT(v.voto) AS giocate,
        g.ruolo,
        g.nome,
        ${nomeFantagazzettaSelect}g."id_giocatore",
        s.maglia,
        s.nome AS squadraseriea,
        u."nome_squadra" AS squadra,
        t."id_squadra" AS idsquadra
      FROM public."v_voti" AS v
      INNER JOIN public."giocatore" AS g
        ON v."idGiocatore" = g."id_giocatore"
      INNER JOIN public."trasferimento" AS t
        ON t."id_giocatore" = g."id_giocatore"
      INNER JOIN public."squadra_serie_a" AS s
        ON s."id_squadra_serie_a" = t."id_squadra_serie_a"
      LEFT JOIN public."utente" AS u
        ON u."id_utente" = t."id_squadra"
      WHERE
        v.voto > 0
        AND (
          (t."data_acquisto" < NOW() AND t."data_cessione" IS NULL)
          OR (
            t."data_cessione" IS NOT NULL
            AND t."data_acquisto" < NOW()
            AND t."data_cessione" > NOW()
          )
        )
        AND t.stagione = p_stagione
        AND g.ruolo = p_ruolo
      GROUP BY
        g.ruolo, g.nome, ${nomeFantagazzettaGroupBy}g."id_giocatore",
        s.nome, u."nome_squadra", s.maglia, t.stagione,
        t."nome_squadra_serie_a", t."nome_squadra", t."id_squadra"
      ORDER BY
        ROUND(AVG(v.voto), 2) DESC,
        ROUND(AVG(v.voto + v.assist + v.ammonizione + v.espulsione + v.gol + v."altriBonus"), 2) DESC,
        COUNT(v.voto) DESC;
    END;
    $BODY$`
  }
}
