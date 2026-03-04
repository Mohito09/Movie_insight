export const isValidImdbId = (id: string) => /^tt\d{7,8}$/.test(id)
