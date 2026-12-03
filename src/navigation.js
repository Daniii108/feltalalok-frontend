export const sections = [
  { key: 'home', title: 'Kezdőlap', icon: 'house-door', group: 'home' },
  { key: 'kutato', title: 'Kutatók', icon: 'people', group: 'database', collection: 'kutato' },
  { key: 'talalmany', title: 'Találmányok', icon: 'lightbulb', group: 'database', collection: 'talalmany' },
  { key: 'crud-kutato', title: 'Kutatók', icon: 'people', group: 'crud', collection: 'kutato', access: 'admin' },
  { key: 'crud-talalmany', title: 'Találmányok', icon: 'lightbulb', group: 'crud', collection: 'talalmany', access: 'admin' },
  { key: 'contact', title: 'Kapcsolat', icon: 'envelope', group: 'contact' },
  { key: 'login', title: 'Bejelentkezés', icon: 'box-arrow-in-right', group: 'account', access: 'guest' },
];

export function canAccessSection(key, user) {
  const section = sections.find(item => item.key === key);
  if (!section) return false;
  if (section.access === 'admin') return user?.admim === true;
  if (section.access === 'authenticated') return Boolean(user);
  if (section.access === 'guest') return !user;
  return true;
}

export function canEditSection(key, user) {
  return user?.admim === true && sections.some(section => section.key === key && section.group === 'crud');
}
