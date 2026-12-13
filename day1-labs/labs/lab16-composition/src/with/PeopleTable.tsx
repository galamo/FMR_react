import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

export const PEOPLE = [
  { name: 'Ada', role: 'admin' },
  { name: 'Bea', role: 'member' },
  { name: 'Cid', role: 'member' },
  { name: 'Dee', role: 'admin' },
] as const;

/** ✅ Real table markup from the UI package: <table>, <thead>, <th>… with styling and a11y built in. */
export function PeopleTable() {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" aria-label="People">
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Role</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {PEOPLE.map((p) => (
            <TableRow key={p.name}>
              <TableCell>{p.name}</TableCell>
              <TableCell>{p.role}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
