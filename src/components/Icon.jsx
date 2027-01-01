const PATHS = {
  search: 'M10.5 3.5a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM16 16l5 5',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M18 6 6 18',
  theme: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm0 0v17M15 5v14M18 8v8',
  arrange: 'M3 3h8v11H3zM14 3h7v6h-7zM14 12h7v9h-7zM3 17h8v4H3z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  visit: 'M7 17 17 7M9 7h8v8',
  link: 'M10 14a4 4 0 0 0 5.7 0l3.6-3.6a4 4 0 0 0-5.7-5.7l-1.1 1.1M14 10a4 4 0 0 0-5.7 0l-3.6 3.6a4 4 0 0 0 5.7 5.7l1.1-1.1',
  edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
  openAll: 'M8 8V4h12v12h-4M4 8h12v12H4z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
};

export default function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>;
}
