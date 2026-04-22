"use client"

import { Warp } from "@paper-design/shaders-react"
import { Cloud, CloudRain, CloudSun, CloudSunRain, MapPin, Sun, PanelsTopLeft } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card";

export default function Homepage() {
    const router = useRouter()

    const handleLogout = () => {
        localStorage.removeItem("fwf-checkin-records")
        localStorage.removeItem("fwf-current-customer")
        router.push("/")
    }

    return (
        <main className="relative min-h-screen overflow-hidden p-8">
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

            <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-6">
                <nav className="rounded-2xl border border-white/30 bg-black/20 px-4 py-3 backdrop-blur-xl">
                    <div className="flex flex-wrap items-center gap-3 text-white">
                        <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-pink-700">
                                <Image
                                    src="/logo.png"
                                    alt="Face Wash Fox logo"
                                    width={36}
                                    height={36}
                                    className="h-9 w-9 rounded-full object-cover"
                                />
                            </div>
                            <div>
                                <p className="text-xs text-white/70"></p>
                                <p className="text-sm font-semibold">Face Wash Fox</p>
                            </div>
                        </div>

                        <div className="rounded-xl bg-white/10 px-3 py-2">
                            <p className="text-xs text-white/70">Khách hàng</p>
                            <p className="text-sm font-semibold">Nguyễn Văn A</p>
                        </div>

                        <div className="rounded-xl bg-white/10 px-3 py-2">
                            <p className="text-xs text-white/70">Dịch vụ</p>
                            <p className="text-sm font-semibold">Soi da chuyên sâu</p>
                        </div>

                        <div className="rounded-xl bg-white/10 px-3 py-2">
                            <p className="text-xs text-white/70">Điểm thưởng</p>
                            <p className="text-sm font-semibold">1,250 điểm</p>
                        </div>

                        <a
                            href="https://cuahang.facewashfox.com/"
                            target="_blank"
                            rel="noreferrer"
                            className="ml-auto inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-white/90"
                        >
                            <MapPin className="h-4 w-4" />
                            Map
                        </a>
                        <a
                            href="https://menu.facewashfox.com/"
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-white/90"
                        >
                            <PanelsTopLeft className="h-4 w-4" />
                            Menu
                        </a>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="ml-2 inline-flex items-center gap-2 rounded-xl border border-white/40 bg-black/30 px-3 py-2 text-sm font-semibold text-white hover:bg-black/45"
                        >
                            Log out
                        </button>
                    </div>
                </nav>

                <div className="grid w-full max-w-xl grid-cols-2 gap-4 mx-auto">
                    {/* <Card className="mb-4 col-span-2 p-px text-center z-10 relative rounded-lg transistion overflow-hidden focus:outline-none">
            <span className="absolute inset-[-1000%] animate-[spin_8s_linear_infinite] bg-[conic-gradient(from_45deg_at_50%_50%,#f64c18_0%,#ee9539_50%,#f64c18_100%)]"></span>
            <div
              className="flex flex-col z-10 justify-center relative rounded-lg w-full p-4 undefined"
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.05) 0%, transparent 40%), linear-gradient(120deg, #0f0e17 0%, #1a1b26 80%)",
              }}
            >
              <CardTitle className="text-gradient text-2xl">
                Border Cards with Animated Gradient
              </CardTitle>
            </div>
          </Card> */}
                    {/* Hourly Forecast Card */}
                    <Card className="col-span-2 p-px relative inline-flex shadow-lg transistion overflow-hidden focus:outline-none">
                        <span className="absolute inset-[-1000%] animate-[spin_8s_linear_infinite] bg-[conic-gradient(from_45deg_at_50%_50%,#080b11_0%,#1B1B26_80%,#0968e5_100%)]"></span>
                        <div
                            className="flex flex-col z-10 p-8 justify-center rounded-xl h-full w-full backdrop-blur-3xl undefined"
                            style={{
                                background:
                                    "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.05) 0%, transparent 40%), linear-gradient(120deg, #0f0e17 0%, #1a1b26 100%)",
                            }}
                        >
                            <div className="relative z-20 flex justify-between text-white text-sm font-medium">
                                <div className=" flex flex-col items-center gap-2 ">
                                    <span>16:00</span>
                                    <Cloud className="h-6 w-6 fill-white" />
                                    <span>+18°</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span>17:00</span>
                                    <Cloud className="h-6 w-6 fill-white" />
                                    <span>+18°</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span>18:00</span>
                                    <CloudRain className="h-6 w-6" />
                                    <span>+16°</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span>19:00</span>
                                    <CloudRain className="h-6 w-6" />
                                    <span>+14°</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span>20:00</span>
                                    <CloudSun className="h-6 w-6 fill-white" />
                                    <span>+15°</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span>21:00</span>
                                    <CloudSunRain className="h-6 w-6" />
                                    <span>+14°</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Current Weather Card */}
                    <Card className="z-10 rounded-xl p-0.5 relative inline-flex shadow-lg transistion overflow-hidden focus:outline-none">
                        <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_45deg_at_50%_50%,#080b11_0%,#172033_80%,#fff_100%)]"></span>
                        <div className=" z-30 flex flex-col bg-linear-to-r from-[#050507] via-[#1B1B26] to-[#0d0e14] rounded-xl items-center justify-center h-full w-full undefined text-white">
                            <div className="text-6xl font-semibold">+18°C</div>
                            <div className="text-lg">Cloudy +18°/+5°</div>
                        </div>
                    </Card>

                    {/* Time and Location Card */}
                    <Card className="relative inline-flex z-10 rounded-2xl p-0.5 transistion overflow-hidden focus:outline-none outline-2 outline-[#21222C]">
                        <span className="absolute -inset-full animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_120deg_at_50%_50%,#080b11_0%,#172033_70%,#e86705_90%)]"></span>
                        <div className="relative p-3 flex flex-col bg-linear-to-r from-[#1A1B26] via-[#1B1B26] to-[#21222C] items-center justify-center rounded-2xl h-full w-full text-white">
                            <div className="text-5xl font-semibold">17:32</div>
                            <div className="text-lg">Sun, November 19</div>
                            <button className="mt-4 inline-flex items-center gap-1 rounded-full bg-black/10 backdrop-blur-xl px-2 py-1 text-sm font-medium">
                                <MapPin className="h-4 w-4" />
                                Tbilisi
                            </button>
                        </div>
                    </Card>

                    {/* Daily Forecast Card */}
                    <Card className="relative col-span-2 rounded-2xl p-0.5 transistion overflow-hidden focus:outline-none outline-2 outline-[#21222C]">
                        <span className="absolute -inset-full animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_120deg_at_50%_50%,#adfda2_0%,#11d3f3_50%,#2278fb_100%)]"></span>
                        <div
                            className="relative z-30 flex flex-col justify-center p-5 gap-4 rounded-2xl h-full w-full text-white"
                            style={{
                                background:
                                    "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.05) 0%, transparent 40%), linear-gradient(120deg, #0f0e17 0%, #1a1b26 100%)",
                            }}
                        >
                            <div className="flex items-center justify-between text-white">
                                <div className="flex items-center gap-2">
                                    <Sun className="h-6 w-6 fill-white" />
                                    <span>Tue, 7 Sep</span>
                                </div>
                                <span className="text-lg">+18°/+4°</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Cloud className="h-6 w-6 fill-white" />
                                    <span>Wed, 8 Sep</span>
                                </div>
                                <span className="text-lg">+20°/+6°</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <CloudRain className="h-6 w-6" />
                                    <span>Thu, 9 Sep</span>
                                </div>
                                <span className="text-lg">+17°/+3°</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Sun className="h-6 w-6 fill-white" />
                                    <span>Fri, 10 Sep</span>
                                </div>
                                <span className="text-lg">+22°/+10°</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <CloudRain className="h-6 w-6" />
                                    <span>Sat, 11 Sep</span>
                                </div>
                                <span className="text-lg">+16°/+5°</span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </main>
    )
}
