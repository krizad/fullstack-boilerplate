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
import type { User } from "@repo/types";

export const dynamic = "force-dynamic";

async function getUsers(): Promise<User[]> {
  const apiUrl = process.env.API_URL ?? "http://localhost:4001";
  const res = await fetch(`${apiUrl}/users`);

  if (!res.ok) {
    throw new Error(`Failed to fetch users: ${res.status}`);
  }

  return res.json();
}

export default async function Home() {
  const users = await getUsers();

  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-8 p-8">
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

      <div className="grid w-full max-w-2xl gap-4">
        {users.map((user) => (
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
    </main>
  );
}
