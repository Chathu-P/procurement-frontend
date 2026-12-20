import { Box, Typography } from '@mui/material'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'

interface EmptyStateProps {
  title: string
  description?: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <Box textAlign="center" py={6} color="text.secondary">
      <InboxOutlinedIcon sx={{ fontSize: 48, mb: 1 }} />
      <Typography variant="h6" color="text.primary">{title}</Typography>
      {description && <Typography mt={0.5}>{description}</Typography>}
    </Box>
  )
}
