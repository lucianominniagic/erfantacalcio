import { z } from 'zod'
import { publicProcedure } from '~/server/orpc'
import { ProbabiliFormazioni } from '~/server/db/entities'

export const getProbabiliFormazioniAggiornamentoORPCProcedure = publicProcedure
  .route({
    method: 'GET',
    path: '/squadre/probabiliFormazioniAggiornamento',
    summary: 'Ultimo aggiornamento delle probabili formazioni di una giornata',
  })
  .input(z.object({ giornataSerieA: z.number() }))
  .handler(async ({ input }) => {
    const ultima = await ProbabiliFormazioni.findOne({
      where: { giornataSerieA: input.giornataSerieA },
      order: { fetchedAt: 'DESC' },
      select: { idProbabileFormazione: true, fetchedAt: true },
    })
    return { fetchedAt: ultima?.fetchedAt ?? null }
  })
