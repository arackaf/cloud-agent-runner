---
name: add-data
description: Add data source to application
disable-model-invocation: true
---

# Add Data

Prompt will request a piece of data be added to this application. If data access is required from the DB (it usually will be) add whatever method, or even module into the `data` folder. Put whatever queries or mutations needed in there.

Add a server function into the `server-functions` folder calling into that new data method / module. If there's already an appropriate module, just add the server function to that. Else, add a new module.

Lastly, in the same server-functions folder, in whatever module the new server function exists, create (if it doesn't exist) `module-name-query-options.ts` and add react query options function - something like this

```ts
export const getLoginStateQueryOptions = () => {
  return queryOptions({
    queryKey: ["login-state"],
    queryFn: () => {
      return getLoginStateServerFn();
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60, // 1 hour
  });
};
```

And export those query options from the server function module.
