'use client'

import { useId } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Avatar,
  Box,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { MilitaryTech } from '@mui/icons-material'
import { orpc } from '~/utils/orpc'
import { getNomeTorneo } from '~/utils/torneo'
import { classificaSchema } from '~/schemas/classifica'
import { z } from 'zod'

interface ClassificaProps {
  nomeTorneo: string
  idTorneo: number | undefined
  gruppo: string | null
}

type ClassificaRow = z.infer<typeof classificaSchema>

export default function Classifica({
  nomeTorneo = '',
  idTorneo,
  gruppo = null,
}: ClassificaProps) {
  const id = useId()
  const theme = useTheme()
  const isXs = useMediaQuery(theme.breakpoints.down('md'))
  const classificaList = useQuery(
    orpc.classifica.list.queryOptions({
      input: { idTorneo: idTorneo ?? 0 },
      enabled: idTorneo !== undefined,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    }),
  )
  const rows = classificaList.data ?? []
  const columns: GridColDef<ClassificaRow>[] = [
    {
      field: 'squadra',
      headerName: 'Squadra',
      flex: isXs ? 5 : 4,
      minWidth: 0,
      renderCell: ({ row }) => (
        <Box
          sx={{
            whiteSpace: 'normal',
            overflowWrap: 'anywhere',
            lineHeight: 1.35,
            py: 0.75,
          }}
        >
          {row.squadra}
        </Box>
      ),
    },
    ...(!isXs
      ? [
          {
            field: 'foto',
            headerName: '',
            width: 36,
            minWidth: 36,
            renderCell: ({ row }: { row: ClassificaRow }) => (
              <Avatar
                src={row.foto ?? undefined}
                alt=""
                sx={{ width: 24, height: 24 }}
              />
            ),
          },
        ]
      : []),
    {
      field: 'punti',
      type: 'number',
      headerName: isXs ? 'P.' : 'Punti',
      description: 'Punti',
      flex: 1,
      minWidth: 24,
      cellClassName: 'classifica-punti',
    },
    {
      field: 'golFatti',
      type: 'number',
      headerName: 'Gol+',
      description: 'Gol fatti',
      flex: 1,
      minWidth: 30,
    },
    {
      field: 'golSubiti',
      type: 'number',
      headerName: 'Gol-',
      description: 'Gol subiti',
      flex: 1,
      minWidth: 30,
    },
    {
      field: 'vinte',
      type: 'number',
      headerName: 'V',
      description: 'Vinte',
      flex: 1,
      minWidth: 24,
    },
    {
      field: 'pareggi',
      type: 'number',
      headerName: 'N',
      description: 'Pareggiate',
      flex: 1,
      minWidth: 24,
    },
    {
      field: 'perse',
      type: 'number',
      headerName: 'P',
      description: 'Perse',
      flex: 1,
      minWidth: 24,
    },
    {
      field: 'fantapunti',
      type: 'number',
      headerName: isXs ? 'FP.' : 'Fantapunti',
      description: 'Fantapunti',
      valueFormatter: (value: number) =>
        value.toLocaleString('it-IT', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      flex: 2,
      minWidth: isXs ? 58 : 78,
    },
  ]

  return (
    <Paper
      component="section"
      aria-labelledby={`${id}-titolo`}
      variant="outlined"
      sx={{ width: '100%', minWidth: 0, overflow: 'hidden', borderRadius: 2.5 }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 1.25,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
        }}
      >
        <Stack direction="row" alignItems="center" gap={0.75}>
          <MilitaryTech sx={{ color: 'champions.main', fontSize: 17 }} />
          <Typography
            id={`${id}-titolo`}
            variant="subtitle2"
            component="h2"
            sx={{ color: 'text.primary', fontWeight: 700 }}
          >
            Classifica
          </Typography>
        </Stack>
        <Typography
          variant="caption"
          sx={{ display: 'block', mt: 0.5, color: 'text.secondary' }}
        >
          {getNomeTorneo(nomeTorneo, gruppo)}
        </Typography>
      </Box>
      <Divider />
      {classificaList.isError ? (
        <Alert severity="error">
          Impossibile caricare la classifica: {classificaList.error.message}
        </Alert>
      ) : classificaList.isLoading || idTorneo === undefined ? (
        <Stack
          spacing={1}
          aria-busy="true"
          aria-label="Caricamento classifica"
          sx={{ p: 1.5 }}
        >
          {Array.from({ length: gruppo ? 8 : 4 }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={36} />
          ))}
        </Stack>
      ) : rows.length === 0 ? (
        <Alert severity="info">Classifica non ancora disponibile.</Alert>
      ) : (
        <Box
          sx={{
            minWidth: 0,
          }}
        >
          <DataGrid
            aria-labelledby={`${id}-titolo`}
            autoHeight
            columnHeaderHeight={40}
            rowHeight={36}
            getRowHeight={() => 'auto'}
            getEstimatedRowHeight={() => 36}
            getRowId={(row: ClassificaRow) => row.idSquadra}
            columns={columns}
            rows={rows}
            disableColumnFilter
            disableColumnMenu
            disableColumnSelector
            disableColumnSorting
            disableColumnResize
            disableRowSelectionOnClick
            hideFooter
            sx={{
              border: 0,
              borderRadius: 0,
              '& .MuiDataGrid-cell, & .MuiDataGrid-columnHeader': { px: 0.5 },
              '& .MuiDataGrid-columnHeaderTitle': {
                fontSize: isXs ? '0.6875rem' : '0.72rem',
              },
              '& .MuiDataGrid-cell': {
                display: 'flex',
                alignItems: 'center',
                minHeight: 36,
                fontVariantNumeric: 'tabular-nums',
              },
              '& .MuiDataGrid-cell--textRight': { justifyContent: 'flex-end' },
              '& .classifica-punti': { fontWeight: 700, color: 'primary.main' },
            }}
          />
        </Box>
      )}
    </Paper>
  )
}
