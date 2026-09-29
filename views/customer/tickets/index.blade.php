@extends('layouts.main')

@section('title', 'My Support Tickets | XSITE')

@section('content')
<div class="container py-5" style="max-width:1000px;">
    @include('customer.partials.nav', ['title' => 'Support Tickets'])

    @if(session('success'))
        <div class="alert rounded-3 border-0 fw-medium mb-4 shadow-sm d-flex align-items-center p-3" style="background:#F0FDF4;border-left:3px solid #16A34A!important;">
            <i class="fas fa-check-circle me-2" style="color:#16A34A;font-size:18px;"></i> {{ session('success') }}
        </div>
    @endif
    @if(session('error'))
        <div class="alert rounded-3 border-0 fw-medium mb-4 shadow-sm d-flex align-items-center p-3" style="background:#FEF2F2;border-left:3px solid #EF4444!important;">
            <i class="fas fa-exclamation-circle me-2" style="color:#EF4444;font-size:18px;"></i> {{ session('error') }}
        </div>
    @endif

    <div class="card border-0 shadow-sm rounded-4 overflow-hidden" style="background:#fff;">
        <div class="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
            <div>
                <h5 class="mb-0 fw-bold" style="color:#0F1B4C;">My Support Tickets</h5>
                <p class="text-muted mb-0" style="font-size:13px;">Track and reply to your open tickets</p>
            </div>
            <a href="/customer/tickets/create" class="btn fw-bold shadow-sm" style="background:linear-gradient(135deg,#4F46E5,#3730A3);color:#fff;border:none;border-radius:10px;padding:9px 18px;font-size:13px;">
                <i class="fas fa-plus me-2"></i>Open New Ticket
            </a>
        </div>

        <div class="table-responsive">
            <table class="table table-hover mb-0" style="border-collapse:collapse;">
                <thead style="background:#F8FAFC;">
                    <tr>
                        <th class="px-4 py-3" style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #F1F5F9;">#</th>
                        <th class="px-4 py-3" style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #F1F5F9;">Subject</th>
                        <th class="px-4 py-3" style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #F1F5F9;">Status</th>
                        <th class="px-4 py-3" style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #F1F5F9;">Last Updated</th>
                        <th class="px-4 py-3" style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #F1F5F9;">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($tickets as $ticket)
                        <tr style="border-bottom:1px solid #F8FAFC;">
                            <td class="px-4 py-3 fw-bold" style="color:#0F1B4C;font-size:13px;">#{{ $ticket->id }}</td>
                            <td class="px-4 py-3" style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px;font-weight:500;color:#111827;">{{ $ticket->subject }}</td>
                            <td class="px-4 py-3">
                                @if($ticket->status == 'open')
                                    <span class="badge rounded-pill px-3 py-2 fw-semibold" style="background:#EFF6FF;color:#2563EB;font-size:11.5px;">Open</span>
                                @elseif($ticket->status == 'in_progress')
                                    <span class="badge rounded-pill px-3 py-2 fw-semibold" style="background:#FFF7ED;color:#EA580C;font-size:11.5px;">In Progress</span>
                                @elseif($ticket->status == 'resolved')
                                    <span class="badge rounded-pill px-3 py-2 fw-semibold" style="background:#F0FDF4;color:#16A34A;font-size:11.5px;">Resolved</span>
                                @else
                                    <span class="badge rounded-pill px-3 py-2 fw-semibold" style="background:#F1F5F9;color:#64748B;font-size:11.5px;">Closed</span>
                                @endif
                            </td>
                            <td class="px-4 py-3" style="color:#9CA3AF;font-size:12.5px;">{{ $ticket->updated_at->diffForHumans() }}</td>
                            <td class="px-4 py-3">
                                <a href="{{ route('customer.tickets.show', $ticket->id) }}" class="btn btn-sm fw-semibold" style="background:#EEF2FF;color:#4F46E5;border:none;border-radius:8px;font-size:12px;padding:6px 14px;">
                                    <i class="fas fa-comments me-1"></i> View Thread
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="text-center py-5">
                                <div class="mb-3" style="font-size:36px;opacity:0.2;"><i class="fas fa-ticket-alt"></i></div>
                                <div class="fw-bold mb-1" style="color:#0F1B4C;font-size:15px;">No support tickets yet</div>
                                <p class="text-muted mb-3" style="font-size:13px;">If you have an issue with a purchase, open a ticket below.</p>
                                <a href="/customer/tickets/create" class="btn fw-bold" style="background:linear-gradient(135deg,#4F46E5,#3730A3);color:#fff;border:none;border-radius:10px;padding:9px 18px;font-size:13px;">
                                    <i class="fas fa-plus me-2"></i>Open a Ticket
                                </a>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($tickets->hasPages())
            <div class="px-4 py-3 border-top" style="border-color:#F1F5F9!important;">
                {{ $tickets->links() }}
            </div>
        @endif
    </div>
</div>
@endsection