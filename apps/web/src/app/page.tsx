import { SignOutButton } from "@/components/auth/sign-out-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isAuthEnabled } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Paginated, User } from "@repo/types";

export const dynamic = "force-dynamic";

async function getUsers(accessToken?: string): Promise<Paginated<User>> {
  const apiUrl = process.env.API_URL ?? "http://localhost:4001";
  const res = await fetch(`${apiUrl}/users`, {
    cache: "no-store",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });

  if (res.status === 401) {
    return { data: [], meta: { page: 1, limit: 20, total: 0 } };
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch users: ${res.status}`);
  }

  return res.json();
}

export default async function Home() {
  let email: string | null = null;
  let accessToken: string | undefined;

  if (isAuthEnabled()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    email = user?.email ?? null;
    accessToken = session?.access_token;
  }

  const users = await getUsers(accessToken);
  const { data, meta } = users;

  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-8 p-8">
      {isAuthEnabled() ? (
        <div className="flex items-center gap-3">
          {email ? (
            <>
              <Badge variant="secondary">{email}</Badge>
              <SignOutButton />
            </>
          ) : (
            <a
              href="/login"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Sign in
            </a>
          )}
        </div>
      ) : null}

      <div className="flex flex-col items-center gap-2 text-center">
        <Badge variant="outline">Turborepo + pnpm</Badge>
        <h1 className="font-heading text-4xl font-bold tracking-tight">
          Fullstack Boilerplate
        </h1>
        <p className="text-muted-foreground max-w-md">
          Next.js 16 fetching from NestJS 11, backed by Prisma 7 on PostgreSQL
          (docker-compose locally, Supabase in production).
        </p>
      </div>

      {isAuthEnabled() && !email ? (
        <p className="text-sm text-muted-foreground">
          Signed out — sign in to load data from the protected API.
        </p>
      ) : null}

      <div className="grid w-full max-w-2xl gap-4">
        {data.map((user) => (
          <Card key={user.id}>
            <CardHeader>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {user.posts.length > 0 ? (
                user.posts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-center justify-between rounded-md border p-3 text-sm"
                  >
                    <span className="font-medium">{post.title}</span>
                    <Badge variant={post.published ? "default" : "secondary"}>
                      {post.published ? "published" : "draft"}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No posts yet.
                </p>
              )}
            </CardContent>
            <CardFooter>
              <a
                href={`mailto:${user.email}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Contact
              </a>
            </CardFooter>
          </Card>
        ))}
      </div>

      {meta.total > 0 ? (
        <p className="text-xs text-muted-foreground">
          Showing {data.length} of {meta.total} users (page {meta.page})
        </p>
      ) : null}
    </main>
  );
}
