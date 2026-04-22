import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { getMongoDb } from "@/lib/mongodb"
import { isIpAllowed } from "@/lib/ip"

type CheckinPayload = {
  name: string
  phone: string
  email: string
  branchId: number
  branch: string
  service: string
  points?: number
  customerLat: number
  customerLng: number
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "")
}

const toRad = (value: number) => (value * Math.PI) / 180
const distanceKm = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
) => {
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export async function POST(request: Request) {
  try {
    const allowedNetworks = (process.env.CHECKIN_ALLOWED_NETWORKS || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)

    if (allowedNetworks.length > 0) {
      const forwardedFor = request.headers.get("x-forwarded-for") || ""
      const realIp = request.headers.get("x-real-ip") || ""
      const sourceIp = (forwardedFor.split(",")[0] || realIp).trim()

      if (!sourceIp || !isIpAllowed(sourceIp, allowedNetworks)) {
        return NextResponse.json(
          { message: 'Checkin chỉ hợp lệ khi kết nối mạng "Face Wash Fox".' },
          { status: 403 },
        )
      }
    }

    const body = (await request.json()) as CheckinPayload

    const name = body.name?.trim()
    const phone = normalizePhone(body.phone || "")
    const email = body.email?.trim().toLowerCase()
    const branchId = Number(body.branchId)
    const service = body.service?.trim()
    const points = Number.isFinite(body.points) ? Number(body.points) : 0
    const customerLat = Number(body.customerLat)
    const customerLng = Number(body.customerLng)

    if (
      !name ||
      !phone ||
      !email ||
      !service ||
      !Number.isFinite(branchId) ||
      !Number.isFinite(customerLat) ||
      !Number.isFinite(customerLng)
    ) {
      return NextResponse.json(
        { message: "Thiếu thông tin bắt buộc." },
        { status: 400 },
      )
    }

    const db = await getMongoDb()
    const branches = db.collection("branches")
    const customers = db.collection("customers")
    const checkins = db.collection("checkins")
    const now = new Date()

    const selectedBranch = await branches.findOne<{
      id: number
      name: string
      lat: number
      lng: number
    }>({ id: branchId, isActive: { $ne: false } })

    if (!selectedBranch) {
      return NextResponse.json(
        { message: "Chi nhánh không hợp lệ." },
        { status: 400 },
      )
    }

    const distance = distanceKm(
      customerLat,
      customerLng,
      selectedBranch.lat,
      selectedBranch.lng,
    )

    if (distance > 1) {
      return NextResponse.json(
        { message: "Bạn đang cách chi nhánh đã chọn quá 1km, không thể checkin." },
        { status: 400 },
      )
    }

    const existingCustomer = await customers.findOne<{
      _id: ObjectId
      name: string
      phone: string
      email: string
      branchId: number
      branch: string
      service: string
      points: number
    }>({
      $or: [{ phone }, { email }],
    })

    let customerId: ObjectId
    if (existingCustomer) {
      customerId = existingCustomer._id
      await customers.updateOne(
        { _id: customerId },
        {
          $set: {
            name,
            phone,
            email,
            branchId,
            branch: selectedBranch.name,
            service,
            points,
            customerLat,
            customerLng,
            lastCheckinAt: now,
            updatedAt: now,
          },
        },
      )
    } else {
      const inserted = await customers.insertOne({
        name,
        phone,
        email,
        branchId,
        branch: selectedBranch.name,
        service,
        points,
        customerLat,
        customerLng,
        createdAt: now,
        updatedAt: now,
        firstCheckinAt: now,
        lastCheckinAt: now,
      })
      customerId = inserted.insertedId
    }

    await checkins.insertOne({
      customerId,
      name,
      phone,
      email,
      branchId,
      branch: selectedBranch.name,
      service,
      points,
      customerLat,
      customerLng,
      distanceKm: Number(distance.toFixed(4)),
      checkinAt: now,
    })

    return NextResponse.json({
      existed: Boolean(existingCustomer),
      message: existingCustomer
        ? "Chào mừng quay trở lại!"
        : "Chào mừng bạn đến với Face Wash Fox!",
    })
  } catch (error) {
    console.error("Checkin API error:", error)
    return NextResponse.json(
      { message: "Không thể lưu checkin lúc này." },
      { status: 500 },
    )
  }
}
