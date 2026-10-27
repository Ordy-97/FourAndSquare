import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { getAdventureStats, loadAdventureStats, type AdventureStats } from '../storage/index.js';

function StatsRow({
  id,
  data,
}: {
  readonly id: string;
  readonly data: AdventureStats['levels'][string];
}): ReactNode {
  return (
    <TableRow hover>
      <TableCell component="th" scope="row">
        {id}
      </TableCell>
      <TableCell align="right">{data.attempts}</TableCell>
      <TableCell align="right">{data.victories}</TableCell>
      <TableCell align="right">{data.consecutiveFailures}</TableCell>
      <TableCell align="right">{data.bestStars} ★</TableCell>
      <TableCell align="right">{data.averageMoves}</TableCell>
      <TableCell align="right">{(data.averageDurationMs / 1000).toFixed(1)} s</TableCell>
    </TableRow>
  );
}

function StatsTable({ stats }: { readonly stats: AdventureStats }): ReactNode {
  const entries = Object.entries(stats.levels).sort(([a], [b]) => a.localeCompare(b));
  if (entries.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
        Aucune statistique de niveau enregistrée pour l'instant.
      </Typography>
    );
  }
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 520 }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>Niveau</TableCell>
            <TableCell align="right">Tentatives</TableCell>
            <TableCell align="right">Victoires</TableCell>
            <TableCell align="right">Échecs cons.</TableCell>
            <TableCell align="right">Étoiles</TableCell>
            <TableCell align="right">Coups moy.</TableCell>
            <TableCell align="right">Durée moy.</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {entries.map(([id, d]) => (
            <StatsRow key={id} id={id} data={d} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function DevStatsScreen(): ReactNode {
  const [stats, setStats] = useState<AdventureStats>(() => getAdventureStats());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void loadAdventureStats().then((data) => setStats(data));
  }, []);

  const handleCopyJson = async () => {
    const json = JSON.stringify(stats, null, 2);
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Container maxWidth="md" sx={{ py: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" component="h1">
          Statistiques Aventure (Dev)
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<ContentCopyIcon />}
          onClick={() => void handleCopyJson()}
        >
          {copied ? 'Copié !' : 'Copier en JSON'}
        </Button>
      </Box>
      <StatsTable stats={stats} />
    </Container>
  );
}
