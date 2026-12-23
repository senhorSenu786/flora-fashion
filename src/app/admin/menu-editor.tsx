import type { Menu } from '@/features/home/schema';
import { editMenu } from './actions';

type At = { menu: string; m?: number; c?: number; l?: number };
function Row({ at, label, link, move }: { at: At; label: string; link?: string; move?: boolean }) {
  return (
    <form action={editMenu} className="row" key={`${label}|${link}`}>
      {Object.entries(at).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <input name="label" defaultValue={label} placeholder={link === undefined ? 'Column heading' : 'Name'} aria-label="Name" />
      {link !== undefined && <input name="link" defaultValue={link} aria-label="Link" />}
      <button name="op" value="save">Save</button>
      {move && <><button name="op" value="up">↑</button><button name="op" value="down">↓</button></>}
      <button name="op" value="delete">Delete</button>
    </form>
  );
}
function Add({ at, text }: { at: At; text: string }) {
  return (
    <form action={editMenu}>
      {Object.entries(at).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button name="op" value="add">{text}</button>
    </form>
  );
}
export function MenuEditor({ name, menu }: { name: 'header' | 'footer'; menu: Menu }) {
  return (<>
    {menu.map((t, m) => (
      <details key={m}><summary>{t.label}</summary>
        <Row at={{ menu: name, m }} label={t.label} link={t.link} move />
        {t.columns.map((col, c) => (
          <details key={c} className="sub"><summary>{col.heading || 'Dropdown links'}</summary>
            <Row at={{ menu: name, m, c }} label={col.heading} move />
            {col.links.map((x, l) => <Row key={l} at={{ menu: name, m, c, l }} label={x.label} link={x.link} move />)}
            <Add at={{ menu: name, m, c }} text="Add link" />
          </details>
        ))}
        <Add at={{ menu: name, m }} text="Add dropdown column" />
      </details>
    ))}
    <Add at={{ menu: name }} text="Add menu" />
  </>);
}
