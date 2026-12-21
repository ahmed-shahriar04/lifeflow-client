export function createAuthConnection(open) {
  let current;

  return {
    get() {
      if (current) return current.ready;
      const entry = {};
      current = entry;
      entry.ready = Promise.resolve().then(open).then((auth) => {
        entry.auth = auth;
        return auth;
      }).catch((error) => {
        if (current === entry) current = undefined;
        throw error;
      });
      return entry.ready;
    },
    discardClosed(error, auth) {
      const cause = error?.cause ?? error;
      if (cause?.name === "MongoTopologyClosedError" && current?.auth === auth) current = undefined;
    },
  };
}
