// swift-tools-version:5.5
import PackageDescription

let package = Package(
  name: "tauri-plugin-glass-tabbar",
  platforms: [
    .iOS(.v15)
  ],
  products: [
    .library(
      name: "tauri-plugin-glass-tabbar",
      type: .static,
      targets: ["tauri-plugin-glass-tabbar"])
  ],
  dependencies: [
    .package(name: "Tauri", path: "../.tauri/tauri-api")
  ],
  targets: [
    .target(
      name: "tauri-plugin-glass-tabbar",
      dependencies: [
        .byName(name: "Tauri")
      ],
      path: "Sources")
  ]
)
