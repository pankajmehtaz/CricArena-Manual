import { Link } from 'react-router-dom';
import { Calendar, ClipboardList, MapPin, Play, Trophy } from 'lucide-react';
import {
  formatMatchDateTime,
  getMatchCardFootnote,
  getTeamInitials,
  getTeamRowsForCard,
} from '../../utils/matchHelpers';
import { teamColor } from '../../utils/teamColor';

const MATCH_STATUS_CONFIG = {
  IN_PROGRESS: {
    label: 'LIVE',
    borderAccent: 'border-l-4 border-l-live',
    badgeClass: 'bg-live text-white',
    isLive: true,
  },
  LIVE: {
    label: 'LIVE',
    borderAccent: 'border-l-4 border-l-live',
    badgeClass: 'bg-live text-white',
    isLive: true,
  },
  SCHEDULED: {
    label: 'UPCOMING',
    borderAccent: 'border-l-4 border-l-upcoming',
    badgeClass: 'bg-blue-100 text-blue-700',
    isLive: false,
  },
  UPCOMING: {
    label: 'UPCOMING',
    borderAccent: 'border-l-4 border-l-upcoming',
    badgeClass: 'bg-blue-100 text-blue-700',
    isLive: false,
  },
  COMPLETED: {
    label: 'RESULT',
    borderAccent: 'border-l-4 border-l-slate-400',
    badgeClass: 'bg-slate-100 text-slate-700',
    isLive: false,
  },
  RESULT: {
    label: 'RESULT',
    borderAccent: 'border-l-4 border-l-slate-400',
    badgeClass: 'bg-slate-100 text-slate-700',
    isLive: false,
  },
  ABANDONED: {
    label: 'ABANDONED',
    borderAccent: 'border-l-4 border-l-amber-500',
    badgeClass: 'bg-amber-100 text-amber-800',
    isLive: false,
  },
};

export default function MatchCard({ match, scorecard, showScorerShortcut = false }) {
  const teamRows = getTeamRowsForCard(match, scorecard);
  const winnerTeamId = scorecard?.result?.winnerTeamId ?? match.winnerTeamId;
  const hasDecidedWinner = winnerTeamId != null;
  const footnote = getMatchCardFootnote(match, scorecard);
  const statusCfg = MATCH_STATUS_CONFIG[match.status] || {
    label: match.status || 'UNKNOWN',
    borderAccent: 'border-l-4 border-l-slate-300',
    badgeClass: 'bg-slate-100 text-slate-700',
    isLive: false,
  };

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border border-slate-200/70 ${statusCfg.borderAccent} bg-surface p-4 sm:p-5 shadow-sm hover:border-brand/40 hover:shadow-md transition-all`}
    >
      <div>
        {/* Top Row: Tournament + Format & Status Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-brand">
              <Trophy className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{match.tournamentName || 'Tournament Match'}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-ink-muted" />
                {formatMatchDateTime(match.matchDateTime)}
              </span>
              <span className="text-ink-muted">•</span>
              <span>
                {match.format} ({match.maxOvers} Ov)
              </span>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${statusCfg.badgeClass}`}
          >
            {statusCfg.isLive && (
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping motion-reduce:animate-none rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
            )}
            {statusCfg.label}
          </span>
        </div>

        {/* Venue */}
        <div className="mt-1.5 flex items-center gap-1 text-xs text-ink-secondary">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
          <span className="truncate">{match.venue}</span>
        </div>

        {/* Team Score Rows */}
        <div className="mt-4 space-y-2.5">
          {teamRows.map((row) => {
            const isWinner = hasDecidedWinner && winnerTeamId === row.teamId;
            const isLoser = hasDecidedWinner && row.teamId != null && winnerTeamId !== row.teamId;
            const isLiveBatting =
              match.status === 'IN_PROGRESS' && row.innings?.status === 'IN_PROGRESS';
            const emphasize = isWinner || isLiveBatting;

            return (
              <div key={row.teamId} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tracking-tight text-white shadow-xs"
                    style={{ backgroundColor: teamColor(row.teamName) }}
                  >
                    {getTeamInitials(row.teamName)}
                  </span>
                  <span
                    className={`truncate text-sm ${
                      emphasize
                        ? 'font-bold text-ink'
                        : isLoser
                          ? 'font-medium text-slate-500'
                          : 'font-medium text-ink-secondary'
                    }`}
                  >
                    {row.teamName}
                  </span>
                </div>

                <div className="shrink-0 text-right tabular-nums">
                  {row.innings ? (
                    <div className="flex items-center justify-end gap-1.5">
                      {isWinner && (
                        <Trophy
                          className="h-3.5 w-3.5 shrink-0 text-amber-500"
                          aria-label="Winner"
                        />
                      )}
                      <span
                        className={`text-base ${
                          isWinner
                            ? 'font-extrabold text-ink'
                            : isLoser
                              ? 'font-semibold text-slate-500'
                              : emphasize
                                ? 'font-extrabold text-ink'
                                : 'font-semibold text-ink-secondary'
                        }`}
                      >
                        {row.innings.totalRuns}/{row.innings.wickets}
                      </span>
                      <span
                        className={`text-xs ${
                          isLoser ? 'text-slate-500' : 'text-ink-muted'
                        }`}
                      >
                        ({row.innings.overs} Ov)
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-ink-muted">
                      {match.status === 'IN_PROGRESS' ? 'Yet to bat' : '—'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footnote & Quick Actions */}
      <div className="mt-4 border-t border-border pt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {match.status === 'COMPLETED' ? (
          <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
            <span>{footnote}</span>
          </div>
        ) : (
          <p
            className={`text-xs font-medium ${
              match.status === 'IN_PROGRESS'
                ? 'text-ink'
                : 'text-ink-secondary'
            }`}
          >
            {footnote}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to={`/matches/${match.id}`}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Details
          </Link>
          <Link
            to={`/matches/${match.id}/scorecard`}
            className="inline-flex items-center gap-1 rounded-full border border-brand-soft bg-surface-mint px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Scorecard
          </Link>
          {showScorerShortcut && match.status === 'SCHEDULED' && (
            <Link
              to={`/matches/${match.id}/setup`}
              className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              Setup
            </Link>
          )}
          {showScorerShortcut && match.status === 'IN_PROGRESS' && (
            <Link
              to={`/matches/${match.id}/score`}
              className="inline-flex items-center gap-1 rounded-full bg-live px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-live focus-visible:ring-offset-2"
            >
              <Play className="h-3 w-3 fill-current" />
              Score
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
