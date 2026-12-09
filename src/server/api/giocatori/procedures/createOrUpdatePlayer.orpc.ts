import { z } from 'zod'
import { adminProcedure } from '~/server/orpc'
import { normalizeNomeGiocatore } from '~/utils/giocatori'
import { Giocatori } from '~/server/db/entities'

export const createOrUpdatePlayerORPCProcedure = adminProcedure
  .route({ method: 'POST', path: '/giocatori/upsert', summary: 'Crea o aggiorna giocatore' })
  .input(
    z.object({
      idGiocatore: z.number(),
      ruolo: z.string(),
      nome: z.string(),
      id_pf: z.number().int().positive().nullable().optional(),
    }),
  )
  .handler(async ({ input }) => {
    try {
      const giocatore = await Giocatori.save({
        idGiocatore: input.idGiocatore,
        nome: normalizeNomeGiocatore(input.nome),
        ruolo: input.ruolo,
        id_pf: input.id_pf ?? null,
      })
      return giocatore.idGiocatore
    } catch (error) {
      console.error('Si è verificato un errore', error)
      throw error
    }
  })
