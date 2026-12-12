declare module 'virtual:campaign-catalog' {
  const entries: readonly import('./data/catalogEntry').CatalogEntry[];
  export default entries;
}
