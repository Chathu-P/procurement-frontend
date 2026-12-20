import { CircularProgress, Stack, Typography } from '@mui/material'
import { strings } from '../i18n/strings'

export function LoadingState() {
  return (
    <Stack alignItems="center" gap={2} py={6} role="status" aria-live="polite">
      <CircularProgress size={32} />
      <Typography>{strings.loading}</Typography>
    </Stack>
  )
}
