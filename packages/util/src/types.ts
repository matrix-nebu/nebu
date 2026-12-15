export type Dictionary<T> = Record<string, T>;

export type Values<T extends Dictionary<unknown>> = T[keyof T];
