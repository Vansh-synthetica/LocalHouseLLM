import { type MouseEvent, useState } from 'react';
import { Check, Copy, Download, Loader2 } from 'lucide-react';
import { type ProductId, formatReleaseDate, formatSize, getProduct, latestRelease } from '@/data/releases';
import { useLiveReleases } from '@/data/liveReleases';

/**
 * Fires a direct file download via a throwaway <a download>, rather than
 * navigating the page to it.
 */
const triggerFileDownload = (url: string) => {
  const a = document.createElement('a');
  a.href = url;
  a.download = '';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
};

/**
 * One-click download link for an app's Windows installer.
 *
 * The href is the installer from the last release sync (src/data/releases.ts),
 * so crawlers, no-JS visitors and "copy link" all get a real file URL. On click
 * it asks GitHub for the current "latest" release first, in case a newer one
 * shipped since the site was built, and falls back to the synced file.
 */
/**
 * Which file a product's "latest" release should look for when the button asks
 * GitHub for a fresh release. Android ships signed .apk files; every other
 * product ships Windows .exe installers.
 */
const ASSET_RX: Partial<Record<ProductId, RegExp>> = {
  'anvira-notes-android': /\.apk$/i,
  'anvira-notes-ios': /\.ipa$/i,
};

export const DownloadButton = ({
  product,
  label,
  className,
}: {
  product: ProductId;
  label: string;
  className: string;
}) => {
  useLiveReleases();
  const [state, setState] = useState<'idle' | 'loading'>('idle');
  const { repo } = getProduct(product);
  const known = latestRelease(product);
  const href = known.installer?.url ?? `https://github.com/${repo}/releases/latest`;

  const handleClick = async (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (state === 'loading') return;
    setState('loading');
    let url = href;
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
      if (res.ok) {
        const data = await res.json();
        const asset = (data.assets ?? []).find((a: { name: string }) =>
          (ASSET_RX[product] ?? /\.exe$/i).test(a.name),
        );
        if (asset) url = asset.browser_download_url;
      }
    } catch {
      // Offline or rate-limited: the synced installer is still a valid download.
    } finally {
      triggerFileDownload(url);
      setState('idle');
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
      aria-busy={state === 'loading'}
      data-version={known.version}
      rel="nofollow"
    >
      {state === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {state === 'loading' ? 'Starting download…' : label}
    </a>
  );
};

/** Copies a value (e.g. a SHA-256) and briefly confirms it. */
export const CopyValue = ({ value, label = 'Copy', className }: { value: string; label?: string; className?: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
      aria-label={copied ? 'Copied' : `${label} to clipboard`}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : label}
    </button>
  );
};

/**
 * Version, date, size, requirements and checksum of an app's current release —
 * the facts people look for before running an unsigned installer.
 */
export const InstallerFacts = ({
  product,
  requires,
  className = 'dl-facts',
}: {
  product: ProductId;
  requires: string;
  className?: string;
}) => {
  useLiveReleases();
  const r = latestRelease(product);
  return (
    <dl className={className}>
      <div>
        <dt>Version</dt>
        <dd>{r.version}</dd>
      </div>
      <div>
        <dt>Released</dt>
        <dd>
          <time dateTime={r.date}>{formatReleaseDate(r.date)}</time>
        </dd>
      </div>
      {r.installer && (
        <div>
          <dt>Download size</dt>
          <dd>{formatSize(r.installer.size)}</dd>
        </div>
      )}
      <div>
        <dt>Requires</dt>
        <dd>{requires}</dd>
      </div>
      {r.installer?.sha256 && (
        <div className="dl-facts__sha">
          <dt>SHA-256 · {r.installer.name}</dt>
          <dd>
            <code>{r.installer.sha256}</code>
            <CopyValue value={r.installer.sha256} />
          </dd>
        </div>
      )}
    </dl>
  );
};
