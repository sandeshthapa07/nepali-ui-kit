/**
 * `T` without the keys `K`, keeping its other known keys. ui-sdk's part props have an index
 * signature, which `Omit` turns every known key into, so components that redefine a prop of a
 * ui-sdk component (like its `children`) drop it with this.
 */
export type Without<T, K extends PropertyKey> = {
  [P in keyof T as P extends K ? never : P]: T[P]
}
