import { NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { TeamMember } from "@/models/TeamMember";
import { Achievement } from "@/models/Achievement";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await connectToDatabase();
    const connected = Boolean(db && isDbConnected());

    let counts = { projects: 0, teamMembers: 0, achievements: 0 };
    if (connected) {
      const [projects, teamMembers, achievements] = await Promise.all([
        Project.countDocuments({}),
        TeamMember.countDocuments({}),
        Achievement.countDocuments({}),
      ]);
      counts = { projects, teamMembers, achievements };
    }

    return NextResponse.json(
      {
        ok: connected,
        dbConnected: connected,
        dbName: (process.env.MONGODB_DB || "creative_tanks").trim(),
        env: {
          mongodbUri: Boolean(process.env.MONGODB_URI),
          authSecret: Boolean(
            process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET
          ),
          cloudinary: Boolean(
            process.env.CLOUDINARY_CLOUD_NAME &&
              process.env.CLOUDINARY_API_KEY &&
              process.env.CLOUDINARY_API_SECRET
          ),
          resend: Boolean(process.env.RESEND_API_KEY),
        },
        counts,
        timestamp: new Date().toISOString(),
      },
      { status: connected ? 200 : 503 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, dbConnected: false, error: err?.message || "Health check failed" },
      { status: 500 }
    );
  }
}
