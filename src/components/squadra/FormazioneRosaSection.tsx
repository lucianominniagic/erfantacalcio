'use client'
import {
  BatteryCharging20,
  BatteryCharging60,
  BatteryChargingFull,
  GppBad,
  MedicalServices,
  SportsSoccer
} from '@mui/icons-material'
import Image from 'next/image'
import {
  Badge,
  Box,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material'
import React from 'react'
import { type z } from 'zod'
import { type giornataSchema } from '~/schemas/calendario'
import { type GiocatoreFormazioneType } from '~/types/squadre'
import { getShortName } from '~/utils/giocatori'
import { magliaRichiedeSfondoBianco } from '~/utils/maglia'
import { getMatch } from './utils'

interface FormaData {
  media: number | null
  giocate: number
}

interface Props {
  roles: string[]
  title: string
  rosa: GiocatoreFormazioneType[]
  campo: GiocatoreFormazioneType[]
  panca: GiocatoreFormazioneType[]
  filterIcons: React.ReactNode[]
  giornate: z.infer<typeof giornataSchema>[]
  handleClickPlayer: (player: GiocatoreFormazioneType) => void
  setIdGiocatoreStat: (id: number) => void
  setOpenModalCalendario: (open: boolean) => void
  formaMap: Map<number, FormaData>
  probabilitaMap: Map<number, number>
  indisponibilitaMap: Map<number, 'squalificato' | 'infortunato'>
}

const getProbabilitaColors = (value: number) =>
  value >= 70
    ? { bg: '#2ecc71', fg: '#0b2a16' }
    : value >= 50
      ? { bg: '#f4d03f', fg: '#222' }
      : { bg: '#e57373', fg: '#fff' }

export function FormazioneRosaSection({
  roles,
  title,
  rosa,
  campo,
  panca,
  filterIcons,
  giornate,
  handleClickPlayer,
  setIdGiocatoreStat,
  setOpenModalCalendario,
  formaMap,
  probabilitaMap,
  indisponibilitaMap,
}: Props) {
  const mergedPlayers = [
    ...rosa
      .filter((p) => roles.includes(p.ruolo))
      .map((p) => ({ ...p, status: 'rosa' as const })),
    ...campo
      .filter((p) => roles.includes(p.ruolo))
      .map((p) => ({ ...p, status: 'campo' as const })),
    ...panca
      .filter((p) => roles.includes(p.ruolo))
      .map((p) => ({ ...p, status: 'panca' as const })),
  ]

  const renderFormaIcon = (idGiocatore: number, onOpenStats: () => void) => {
    const forma = formaMap.get(idGiocatore)
    if (!forma) return null

    const { media, giocate } = forma
    if (giocate < 2 || media === null) return null

    const { icon, color, badgeColor } =
      media < 6
        ? { icon: <BatteryCharging20 />, color: '#e57373', badgeColor: '#e57373' }
        : media <= 6.5
          ? { icon: <BatteryCharging60 />, color: '#ffd54f', badgeColor: '#f9a825' }
          : { icon: <BatteryChargingFull />, color: '#66bb6a', badgeColor: '#66bb6a' }

    return (
      <IconButton size="small" onClick={onOpenStats} sx={{ color }}>
        <Badge
          badgeContent={media.toFixed(1)}
          anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.75rem',
              minWidth: 24,
              height: 16,
              backgroundColor: badgeColor,
              border: `1px solid`,
              color: 'white',
            },
          }}
        >
          {icon}
        </Badge>
      </IconButton>
    )
  }

  const renderStatusIcon = (
    player: GiocatoreFormazioneType & { status: 'rosa' | 'campo' | 'panca' },
  ) => {
    if (player.status === 'campo') {
      return (
        <Tooltip title="Titolare">
          <IconButton>
            <SportsSoccer color="success" />
          </IconButton>
        </Tooltip>
      )
    }
    if (player.status === 'panca') {
      return (
        <Tooltip title={`Riserva ${player.riserva}`}>
          <IconButton>{filterIcons[(player.riserva ?? 7) - 1]}</IconButton>
        </Tooltip>
      )
    }
    return null
  }

  return (
    <Grid item xs={12} md={6}>
      <Box>
        <Typography variant="h5">{title}</Typography>
        <List sx={{ bgcolor: 'background.paper' }}>
          {mergedPlayers.map((player) => (
            <Grid container spacing={0} key={player.idGiocatore}>
              <Grid item xs={9}>
                <div onClick={() => handleClickPlayer(player)}>
                  <ListItem
                    sx={{
                      cursor: 'pointer',
                      zIndex: 2,
                      paddingTop: '0px',
                      paddingBottom: '0px',
                      paddingLeft: '0px',
                    }}
                  >
                    <ListItemText
                      disableTypography
                      primary={
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.75,
                            minWidth: 0,
                          }}
                        >
                          <Image
                            src={`/images/maglie/${player.magliaSquadraSerieA ?? 'NoSerieA.gif'}`}
                            alt={`Maglia ${player.nomeSquadraSerieA ?? 'squadra'}`}
                            width={24}
                            height={21}
                            style={{
                              flexShrink: 0,
                              objectFit: 'contain',
                              backgroundColor: magliaRichiedeSfondoBianco(
                                player.magliaSquadraSerieA,
                              )
                                ? '#fff'
                                : undefined,
                            }}
                          />
                          <Typography noWrap>{getShortName(player.nome)}</Typography>
                          {indisponibilitaMap.has(player.idGiocatore) ? (
                            indisponibilitaMap.get(player.idGiocatore) === 'squalificato' ? (
                              <Tooltip title="Squalificato">
                                <GppBad color="error" fontSize="small" sx={{ flexShrink: 0 }} />
                              </Tooltip>
                            ) : (
                              <Tooltip title="Infortunato">
                                <MedicalServices
                                  color="warning"
                                  fontSize="small"
                                  sx={{ flexShrink: 0 }}
                                />
                              </Tooltip>
                            )
                          ) : (
                            probabilitaMap.has(player.idGiocatore) &&
                            (() => {
                              const value = probabilitaMap.get(player.idGiocatore)!
                              const { bg, fg } = getProbabilitaColors(value)
                              return (
                                <Box
                                  component="span"
                                  sx={{
                                    bgcolor: bg,
                                    color: fg,
                                    borderRadius: 1,
                                    px: 0.75,
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    lineHeight: '18px',
                                    flexShrink: 0,
                                  }}
                                >
                                  {value}%
                                </Box>
                              )
                            })()
                          )}
                        </Box>
                      }
                      secondary={`(${player.nomeSquadraSerieA
                        ?.toUpperCase()
                        .substring(0, 3)}) - ${getMatch(giornate[0], player, false)}`}
                    />
                  </ListItem>
                </div>
              </Grid>
              <Grid item xs={1.5} display="flex" justifyContent="flex-end" alignItems="center">
                {renderStatusIcon(player)}
              </Grid>
              <Grid item xs={1.5} display="flex" justifyContent="flex-end" alignItems="center">
                {renderFormaIcon(player.idGiocatore, () => {
                  setIdGiocatoreStat(player.idGiocatore)
                  setOpenModalCalendario(true)
                })}
              </Grid>
            </Grid>
          ))}
        </List>
      </Box>
    </Grid>
  )
}
