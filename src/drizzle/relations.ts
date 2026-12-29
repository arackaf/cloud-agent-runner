import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, r => ({
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
    }),
  },
  user: {
    accounts: r.many.account(),
    githubRepositoriesViaCloudflareBindings: r.many.githubRepositories({
      alias: "githubRepositories_id_user_id_via_cloudflareBindings",
    }),
    cloudflareBindings: r.many.cloudflareBindings(),
    githubRepositoriesUserId: r.many.githubRepositories({
      alias: "githubRepositories_userId_user_id",
    }),
    sessions: r.many.session(),
    setupValues: r.many.setupValues(),
    userThreadInfos: r.many.userThreadInfo(),
  },
  githubRepositories: {
    users: r.many.user({
      from: r.githubRepositories.id.through(r.cloudflareBindings.githubRepo),
      to: r.user.id.through(r.cloudflareBindings.userId),
      alias: "githubRepositories_id_user_id_via_cloudflareBindings",
    }),
    cloudflareBindings: r.many.cloudflareBindings(),
    user: r.one.user({
      from: r.githubRepositories.userId,
      to: r.user.id,
      alias: "githubRepositories_userId_user_id",
    }),
  },
  cloudflareBindings: {
    githubRepository: r.one.githubRepositories({
      from: r.cloudflareBindings.githubRepo,
      to: r.githubRepositories.id,
    }),
    user: r.one.user({
      from: r.cloudflareBindings.userId,
      to: r.user.id,
    }),
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
    }),
  },
  setupValues: {
    user: r.one.user({
      from: r.setupValues.userId,
      to: r.user.id,
    }),
  },
  userThreadInfo: {
    user: r.one.user({
      from: r.userThreadInfo.userId,
      to: r.user.id,
    }),
  },
}));
