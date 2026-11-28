import Tauri
import UIKit
import WebKit

/// One button in the bar: the app sends these from the web layer so the native
/// bar always matches the sections the web build exposes.
private struct GlassTabItem: Decodable {
  let id: String
  let label: String
  let symbol: String
  let badge: Int?
}

private struct GlassTabState: Decodable {
  let items: [GlassTabItem]
  let selected: String
  let accent: String?
}

/// Draws a floating Liquid Glass tab bar over the webview on iOS.
///
/// The page drives it with `plugin:glass-tabbar|update`; taps call back into
/// `window.__daymapGlassTab(id)` so React keeps owning navigation.
final class GlassTabbarPlugin: Plugin {
  private weak var webview: WKWebView?
  private var bar: UIView?
  private var glassView: UIVisualEffectView?
  private var stack: UIStackView?
  private var selection: UIView?
  private var selectionConstraints: [NSLayoutConstraint] = []
  private var buttons: [UIButton] = []
  private var badgeLabels: [UILabel] = []
  private var itemIds: [String] = []
  private var selectedId = ""
  private var accent = UIColor.systemIndigo

  override func load(webview: WKWebView) {
    self.webview = webview
  }

  @objc public func update(_ invoke: Invoke) throws {
    let state = try invoke.parseArgs(GlassTabState.self)
    DispatchQueue.main.async {
      self.render(state)
      invoke.resolve()
    }
  }

  @objc public func hide(_ invoke: Invoke) throws {
    DispatchQueue.main.async {
      self.bar?.removeFromSuperview()
      self.bar = nil
      self.glassView = nil
      self.stack = nil
      self.selection = nil
      self.buttons = []
      self.badgeLabels = []
      self.itemIds = []
      invoke.resolve()
    }
  }

  // MARK: - Drawing

  private func render(_ state: GlassTabState) {
    guard let webview, let host = webview.superview else { return }
    if let hex = state.accent, let colour = UIColor(hexString: hex) {
      accent = colour
    }

    let bar = self.bar ?? makeBar(in: host)
    if bar.superview !== host {
      host.addSubview(bar)
      installBarConstraints(bar, in: host)
    }
    if #available(iOS 26.0, *), let glass = glassView?.effect as? UIGlassEffect {
      glass.tintColor = accent.withAlphaComponent(0.18)
    }
    selection?.backgroundColor = accent.withAlphaComponent(0.16)

    selectedId = state.selected
    rebuild(items: state.items)
    applySelection()
  }

  private func makeBar(in host: UIView) -> UIView {
    let container = UIView()
    container.translatesAutoresizingMaskIntoConstraints = false

    let effectView: UIVisualEffectView
    if #available(iOS 26.0, *) {
      let glass = UIGlassEffect(style: .regular)
      glass.isInteractive = true
      glass.tintColor = accent.withAlphaComponent(0.18)
      effectView = UIVisualEffectView(effect: glass)
    } else {
      effectView = UIVisualEffectView(effect: UIBlurEffect(style: .systemChromeMaterial))
    }
    effectView.translatesAutoresizingMaskIntoConstraints = false
    effectView.layer.cornerRadius = 20
    effectView.layer.cornerCurve = .continuous
    effectView.clipsToBounds = true
    container.addSubview(effectView)

    let inner = effectView.contentView
    let pill = UIView()
    pill.translatesAutoresizingMaskIntoConstraints = false
    pill.layer.cornerRadius = 14
    pill.layer.cornerCurve = .continuous
    pill.backgroundColor = accent.withAlphaComponent(0.16)
    pill.isUserInteractionEnabled = false
    inner.addSubview(pill)

    let row = UIStackView()
    row.axis = .horizontal
    row.distribution = .fillEqually
    row.alignment = .fill
    row.translatesAutoresizingMaskIntoConstraints = false
    inner.addSubview(row)

    NSLayoutConstraint.activate([
      effectView.leadingAnchor.constraint(equalTo: container.leadingAnchor),
      effectView.trailingAnchor.constraint(equalTo: container.trailingAnchor),
      effectView.topAnchor.constraint(equalTo: container.topAnchor),
      effectView.bottomAnchor.constraint(equalTo: container.bottomAnchor),
      row.leadingAnchor.constraint(equalTo: inner.leadingAnchor, constant: 6),
      row.trailingAnchor.constraint(equalTo: inner.trailingAnchor, constant: -6),
      row.topAnchor.constraint(equalTo: inner.topAnchor, constant: 6),
      row.bottomAnchor.constraint(equalTo: inner.bottomAnchor, constant: -6),
    ])

    self.bar = container
    self.glassView = effectView
    self.stack = row
    self.selection = pill
    return container
  }

  private func installBarConstraints(_ bar: UIView, in host: UIView) {
    NSLayoutConstraint.activate([
      bar.leadingAnchor.constraint(equalTo: host.leadingAnchor, constant: 8),
      bar.trailingAnchor.constraint(equalTo: host.trailingAnchor, constant: -8),
      bar.bottomAnchor.constraint(equalTo: host.safeAreaLayoutGuide.bottomAnchor, constant: -8),
      bar.heightAnchor.constraint(equalToConstant: 56),
    ])
  }

  private func rebuild(items: [GlassTabItem]) {
    guard let stack else { return }
    stack.arrangedSubviews.forEach { $0.removeFromSuperview() }
    buttons = []
    badgeLabels = []
    itemIds = items.map { $0.id }

    for item in items {
      let button = UIButton(type: .system)
      var config = UIButton.Configuration.plain()
      config.image = UIImage(
        systemName: item.symbol,
        withConfiguration: UIImage.SymbolConfiguration(pointSize: 19, weight: .regular)
      )
      config.contentInsets = NSDirectionalEdgeInsets(top: 0, leading: 0, bottom: 0, trailing: 0)
      button.configuration = config
      button.accessibilityLabel = item.label
      button.isAccessibilityElement = true
      button.addAction(
        UIAction { [weak self] _ in self?.select(item.id) },
        for: .touchUpInside
      )

      let badge = UILabel()
      badge.font = .systemFont(ofSize: 9, weight: .bold)
      badge.textColor = .white
      badge.textAlignment = .center
      badge.backgroundColor = UIColor(red: 0.85, green: 0.24, blue: 0.28, alpha: 1)
      badge.layer.cornerRadius = 7
      badge.clipsToBounds = true
      badge.isUserInteractionEnabled = false
      badge.translatesAutoresizingMaskIntoConstraints = false
      if let count = item.badge, count > 0 {
        badge.text = count > 99 ? "99+" : "\(count)"
        badge.isHidden = false
      } else {
        badge.text = nil
        badge.isHidden = true
      }
      button.addSubview(badge)
      NSLayoutConstraint.activate([
        badge.topAnchor.constraint(equalTo: button.topAnchor, constant: 2),
        badge.trailingAnchor.constraint(equalTo: button.trailingAnchor, constant: -10),
        badge.heightAnchor.constraint(equalToConstant: 14),
        badge.widthAnchor.constraint(greaterThanOrEqualToConstant: 14),
      ])

      stack.addArrangedSubview(button)
      buttons.append(button)
      badgeLabels.append(badge)
    }
  }

  private func applySelection() {
    for (index, button) in buttons.enumerated() {
      let isSelected = itemIds[index] == selectedId
      button.configuration?.baseForegroundColor = isSelected ? accent : UIColor.secondaryLabel
      button.tintColor = isSelected ? accent : UIColor.secondaryLabel
    }

    guard let selection, let stack,
          let index = itemIds.firstIndex(of: selectedId),
          index < buttons.count else { return }
    NSLayoutConstraint.deactivate(selectionConstraints)
    let button = buttons[index]
    selectionConstraints = [
      selection.leadingAnchor.constraint(equalTo: button.leadingAnchor, constant: 6),
      selection.trailingAnchor.constraint(equalTo: button.trailingAnchor, constant: -6),
      selection.topAnchor.constraint(equalTo: stack.topAnchor),
      selection.bottomAnchor.constraint(equalTo: stack.bottomAnchor),
    ]
    NSLayoutConstraint.activate(selectionConstraints)
    selection.superview?.bringSubviewToFront(stack)
  }

  private func select(_ id: String) {
    selectedId = id
    applySelection()
    UIImpactFeedbackGenerator(style: .light).impactOccurred()
    let escaped = id.replacingOccurrences(of: "\\", with: "\\\\")
      .replacingOccurrences(of: "'", with: "\\'")
    webview?.evaluateJavaScript(
      "window.__daymapGlassTab && window.__daymapGlassTab('\(escaped)');"
    )
  }
}

@_cdecl("init_plugin_glass_tabbar")
public func initPlugin() -> Plugin {
  return GlassTabbarPlugin()
}

private extension UIColor {
  /// Parses `#rgb`, `#rrggbb` and `#rrggbbaa`, the formats the app's palette uses.
  convenience init?(hexString: String) {
    var hex = hexString.trimmingCharacters(in: .whitespacesAndNewlines)
    if hex.hasPrefix("#") { hex.removeFirst() }
    if hex.count == 3 {
      hex = hex.map { "\($0)\($0)" }.joined()
    }
    guard hex.count == 6 || hex.count == 8, let value = UInt64(hex, radix: 16) else {
      return nil
    }
    let hasAlpha = hex.count == 8
    let red = CGFloat((value >> (hasAlpha ? 24 : 16)) & 0xFF) / 255
    let green = CGFloat((value >> (hasAlpha ? 16 : 8)) & 0xFF) / 255
    let blue = CGFloat((value >> (hasAlpha ? 8 : 0)) & 0xFF) / 255
    let alpha = hasAlpha ? CGFloat(value & 0xFF) / 255 : 1
    self.init(red: red, green: green, blue: blue, alpha: alpha)
  }
}
