'use client'
import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import { useMutation } from '@tanstack/react-query'
import { orpc } from '~/utils/orpc'
import PageHeader from '~/components/PageHeader'
import LoadingSpinner from '~/components/LinearProgressBar/LoadingSpinner'
import Schedule from '@mui/icons-material/Schedule'
import Email from '@mui/icons-material/Email'

// ─── Tipi locali per i risultati ─────────────────────────────────────────────

interface ReminderResult {
  inviate: number
  destinatari: string[]
}

// ─── Helper di formattazione italiano ────────────────────────────────────────

function formatReminderResult(data: ReminderResult): string {
  if (data.inviate === 0) {
    return 'Nessuna email inviata: nessuna partita in programma oggi.'
  }
  const dest =
    data.destinatari.length > 0 ? ` (${data.destinatari.join(', ')})` : ''
  return `Email inviate: ${data.inviate}${dest}.`
}

// ─── Pagina ───────────────────────────────────────────────────────────────────

export default function JobsPage() {
  // ── Reminder formazioni ───────────────────────────────────────────────────
  const [reminderResult, setReminderResult] = useState<ReminderResult | null>(
    null,
  )
  const [reminderError, setReminderError] = useState<string | null>(null)

  const reminderMutation = useMutation(
    orpc.jobs.runFormazioneReminder.mutationOptions(),
  )

  const handleReminderClick = async () => {
    setReminderResult(null)
    setReminderError(null)
    try {
      const result = await reminderMutation.mutateAsync(undefined)
      setReminderResult(result)
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Errore durante l\'esecuzione.'
      setReminderError(msg)
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ width: '100%' }}>
      <PageHeader
        title="Job pianificati"
        subtitle="Esegui manualmente i job cron dell'applicazione"
        Icon={Schedule}
      />

      <Grid container spacing={3}>
        {/* ── Card 1: Promemoria formazioni ─────────────────────────────── */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Email color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Promemoria formazioni
                  </Typography>
                </Stack>

                <Typography variant="body2" color="text.secondary">
                  Invia le email di promemoria alle squadre che hanno partite in
                  programma oggi secondo il calendario di Serie A. Il job
                  ricerca le giornate odierne e notifica i presidenti coinvolti.
                </Typography>

                <Box>
                  <Button
                    variant="contained"
                    startIcon={<Email />}
                    onClick={() => { void handleReminderClick() }}
                    disabled={reminderMutation.isPending}
                  >
                    Esegui promemoria
                  </Button>
                </Box>

                {reminderMutation.isPending && <LoadingSpinner />}

                {reminderResult && !reminderMutation.isPending && (
                  <Alert severity="success">
                    {formatReminderResult(reminderResult)}
                  </Alert>
                )}

                {reminderError && !reminderMutation.isPending && (
                  <Alert severity="error">{reminderError}</Alert>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
