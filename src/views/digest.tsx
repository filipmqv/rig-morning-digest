import type { DigestRow } from '../digest/types.js';

function ownerCell(owner: string | null) {
  return owner ?? '—';
}

function rowClass(row: DigestRow) {
  if (row.lastStatus === 'fail') return 'warn';
  if (row.retries >= 3) return 'warn';
  return undefined;
}

export function DigestPage({ night, rows, badLines }: { night: string; rows: DigestRow[]; badLines: number }) {
  if (rows.length === 0) {
    return (
      <>
        <h1>digest · {night}</h1>
        <p class="mute">nothing ran</p>
      </>
    );
  }

  return (
    <>
      <h1>digest · {night}</h1>
      {badLines > 0 ? <p class="mute">{badLines} bad line{badLines === 1 ? '' : 's'} skipped</p> : null}
      <table>
        <thead>
          <tr>
            <th>job</th>
            <th>owner</th>
            <th>runs</th>
            <th>retries</th>
            <th>last</th>
            <th>error</th>
            <th>first</th>
            <th>last at</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr class={rowClass(row)}>
              <td>{row.job}</td>
              <td>{ownerCell(row.owner)}</td>
              <td>{row.runs}</td>
              <td>{row.retries}</td>
              <td>{row.lastStatus}</td>
              <td>{row.lastError ?? '—'}</td>
              <td>{row.firstAt}</td>
              <td>{row.lastAt}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}