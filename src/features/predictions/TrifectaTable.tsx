import { Table } from '@mantine/core';
import { combinationKey, formatOdds, formatProbability } from '../../lib/formatters';

type TrifectaTableProps = {
  rows: { combination: number[]; probability: number; odds: number | null }[];
};

export function TrifectaTable({ rows }: TrifectaTableProps) {
  return (
    <Table striped>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>組番</Table.Th>
          <Table.Th>確率</Table.Th>
          <Table.Th>倍率</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {rows.map((row) => (
          <Table.Tr key={combinationKey(row.combination)}>
            <Table.Td>{combinationKey(row.combination)}</Table.Td>
            <Table.Td>{formatProbability(row.probability)}</Table.Td>
            <Table.Td>{formatOdds(row.odds)}</Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
