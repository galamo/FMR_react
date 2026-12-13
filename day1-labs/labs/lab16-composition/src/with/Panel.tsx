import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import type { ReactNode } from 'react';

/** ✅ A slot: Panel draws the frame and the title. It does not know (or care) what the body is. */
export function Panel({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Card variant="outlined">
      <CardHeader title={title} />
      <CardContent>{children}</CardContent>
    </Card>
  );
}
