"use client"

import { Warp } from "@paper-design/shaders-react"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useMemo, useState } from "react"

type CheckinPayload = {
  name: string
  phone: string
  email: string
  branchId: number
  branch: string
  service: string
  points: number
  customerLat: number
  customerLng: number
}

type Branch = {
  id: number
  name: string
  city: string
  lat: number
  lng: number
}

export default function Home() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [branchId, setBranchId] = useState("")
  const [service, setService] = useState("")
  const [points, setPoints] = useState("0")
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [branches, setBranches] = useState<Branch[]>([])
  const [isLoadingBranches, setIsLoadingBranches] = useState(true)
  const [customerPosition, setCustomerPosition] = useState<{
    lat: number
    lng: number
  } | null>(null)

  const normalizePhone = (value: string) => value.replace(/\D/g, "")

  const selectedBranch = useMemo(
    () => branches.find((item) => item.id === Number(branchId)),
    [branchId, branches],
  )

  useEffect(() => {
    const loadBranches = async () => {
      try {
        const response = await fetch("/api/branches")
        const data = (await response.json()) as { items?: Branch[] }
        setBranches(data.items || [])
      } catch {
        setMessage("Không tải được danh sách chi nhánh.")
      } finally {
        setIsLoadingBranches(false)
      }
    }

    void loadBranches()
  }, [])

  const requestLocation = async () =>
    new Promise<{ lat: number; lng: number }>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Trình duyệt không hỗ trợ định vị."))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        () => reject(new Error("Vui lòng cấp quyền vị trí để checkin.")),
        { enableHighAccuracy: true, timeout: 10000 },
      )
    })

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    if (!selectedBranch) {
      setMessage("Vui lòng chọn chi nhánh checkin.")
      return
    }

    let currentPosition: { lat: number; lng: number }
    try {
      currentPosition = await requestLocation()
      setCustomerPosition(currentPosition)
    } catch (error) {
      setMessage((error as Error).message)
      return
    }

    const distance = distanceKm(
      currentPosition.lat,
      currentPosition.lng,
      selectedBranch.lat,
      selectedBranch.lng,
    )

    if (distance > 1) {
      setMessage("Bạn đang cách chi nhánh đã chọn quá 1km, không thể checkin.")
      return
    }

    const nextRecord: CheckinPayload = {
      name: name.trim(),
      phone: normalizePhone(phone),
      email: email.trim().toLowerCase(),
      branchId: selectedBranch.id,
      branch: selectedBranch.name,
      service: service.trim(),
      points: Number.parseInt(points, 10) || 0,
      customerLat: currentPosition.lat,
      customerLng: currentPosition.lng,
    }

    if (
      !nextRecord.name ||
      !nextRecord.phone ||
      !nextRecord.email ||
      !nextRecord.service
    ) {
      setMessage("Vui lòng nhập đầy đủ thông tin checkin.")
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch("/api/checkin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nextRecord),
      })

      const data = (await response.json()) as { message?: string }
      if (!response.ok) {
        setMessage(data.message || "Có lỗi xảy ra khi lưu checkin.")
        setIsSubmitting(false)
        return
      }

      localStorage.setItem("fwf-current-customer", JSON.stringify(nextRecord))
      setMessage(data.message || "Checkin thành công.")
      setTimeout(() => {
        router.push("/Home")
      }, 1200)
    } catch {
      setMessage("Không thể kết nối hệ thống. Vui lòng thử lại.")
      setIsSubmitting(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background shader */}
      <div className="absolute inset-0">
        <Warp
          style={{ height: "100%", width: "100%" }}
          proportion={0.45}
          softness={1}
          distortion={0.25}
          swirl={0.8}
          swirlIterations={10}
          shape="checks"
          shapeScale={0.1}
          scale={1}
          rotation={0}
          speed={1}
          colors={["hsl(340, 100%, 20%)", "hsl(320, 100%, 75%)", "hsl(350, 90%, 30%)", "hsl(330, 100%, 80%)"]}
        />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-8">
        <div className="max-w-2xl w-full text-center space-y-8">
          <h1 className="text-white text-6xl md:text-7xl font-sans font-light italic">Hệ Thống Checkin Nhận Quà</h1>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Nhập họ tên"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
            />
            <input
              type="tel"
              placeholder="Nhập số điện thoại"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
              className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
            />
            <input
              type="email"
              placeholder="Nhập email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
            />
            <select
              value={branchId}
              onChange={(event) => setBranchId(event.target.value)}
              required
              disabled={isLoadingBranches}
              className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 disabled:opacity-60"
            >
              <option value="" className="text-black">
                {isLoadingBranches ? "Đang tải chi nhánh..." : "Chọn chi nhánh checkin"}
              </option>
              {branches.map((item) => (
                <option key={item.id} value={item.id} className="text-black">
                  {item.city} - {item.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Nhập dịch vụ đang sử dụng"
              value={service}
              onChange={(event) => setService(event.target.value)}
              required
              className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
            />
            <input
              type="number"
              placeholder="Nhập điểm hiện tại"
              min={0}
              value={points}
              onChange={(event) => setPoints(event.target.value)}
              className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
            />
            <p className="text-sm text-white/80">
              Checkin yêu cầu bật vị trí và bạn phải ở trong bán kính 1km của chi nhánh đã chọn.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-white px-8 py-4 text-sm font-semibold tracking-wide text-black transition-all hover:bg-white/90 hover:scale-[1.01]"
            >
              {isSubmitting ? "Đang chuyển trang..." : "Checkin"}
            </button>
            {customerPosition && (
              <p className="text-xs text-white/70">
                Vị trí hiện tại: {customerPosition.lat.toFixed(5)}, {customerPosition.lng.toFixed(5)}
              </p>
            )}
            {message && <p className="text-base font-medium text-white">{message}</p>}
          </form>

          {/* Description text */}
          <p className="text-white/90 text-lg font-sans font-light leading-relaxed">
          Checkin ngay để nhận quà độc quyền và ưu đãi dành riêng cho bạn.
          Số lượng có hạn, đăng ký sớm để không bỏ lỡ các phần quà giá trị từ nhà Cáo nhé!!!
          </p>
        </div>
      </div>
    </main>
  )
}
