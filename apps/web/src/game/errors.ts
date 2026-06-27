export class DataLookupError extends Error {
  public constructor(
    public readonly collection: string,
    public readonly key: string,
  ) {
    super(`Missing ${collection} data for key "${key}"`)
    this.name = "DataLookupError"
  }
}
