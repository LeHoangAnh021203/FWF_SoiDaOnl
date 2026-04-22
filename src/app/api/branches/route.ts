import { NextResponse } from "next/server";

import { getMongoDb } from "@/lib/mongodb";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city")?.trim();

    const db = await getMongoDb();
    const query: Record<string, unknown> = { isActive: { $ne: false } };

    if (city) {
      query.city = city;
    }

    const items = await db
      .collection("branches")
      .find(query, {
        projection: {
          _id: 0,
          id: 1,
          name: 1,
          address: 1,
          phone: 1,
          services: 1,
          lat: 1,
          lng: 1,
          hours: 1,
          mapsUrl: 1,
          city: 1,
        },
      })
      .sort({ city: 1, id: 1 })
      .toArray();

    return NextResponse.json({ items, total: items.length });
  } catch (error) {
    console.error("GET /api/branches error:", error);
    return NextResponse.json(
      { message: "Không thể lấy danh sách chi nhánh." },
      { status: 500 },
    );
  }
}
