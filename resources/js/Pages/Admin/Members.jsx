import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import Modal from '../../Components/Molecules/Modal';
import SearchBar from '../../Components/Molecules/SearchBar';
import { presentMember } from '../../Data/presenters';
import AdminLayout from '../../Layouts/AdminLayout';

const STATUS_FILTERS = [
    { value: '', label: 'Semua status' },
    { value: 'aktif', label: 'Aktif' },
    { value: 'nonaktif', label: 'Nonaktif' },
];

export default function Members({
    members = [],
    districts = [],
    filters = { search: '', district: '', status: '' },
}) {
    const flash = usePage().props.flash;
    const [query, setQuery] = useState(filters.search ?? '');
    const [districtFilter, setDistrictFilter] = useState(filters.district ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [selectedMemberId, setSelectedMemberId] = useState(null);

    const memberList = members.map((member) => presentMember(member));
    const districtFilters = [
        { value: '', label: 'Semua kecamatan' },
        ...districts.map((district) => ({ value: district, label: district })),
    ];
    const selectedMember =
        memberList.find((member) => member.id === selectedMemberId) ?? null;
    const activeCount = memberList.filter((member) => member.status === 'Aktif').length;
    const inactiveCount = memberList.length - activeCount;

    const runFilter = (next) => {
        router.get(
            '/admin/members',
            {
                search: next.search,
                district: next.district,
                status: next.status,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const resetFilters = () => {
        setQuery('');
        setDistrictFilter('');
        setStatusFilter('');
        runFilter({ search: '', district: '', status: '' });
    };

    const toggleStatus = (member) => {
        router.patch(`/admin/members/${member.id}/toggle-status`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Direktori Anggota | GrowSpace"
            activePath="/admin/members"
        >
            <div className="space-y-8">
                <header className="space-y-3">
                    <Badge variant="gold">Direktori komunitas</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                        Anggota Komunitas
                    </h1>
                    <p className="text-sm text-mocha/85">
                        Kenali anggota Muslimah Sakinah Jambi dan pantau status keaktifan mereka.
                        Data jurnal pribadi tidak ditampilkan di panel admin.
                    </p>
                </header>

                {flash?.status && (
                    <div
                        role="status"
                        className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
                    >
                        {flash.status}
                    </div>
                )}

                <section className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: 'Total anggota', value: memberList.length, icon: 'users' },
                        { label: 'Aktif', value: activeCount, icon: 'check-circle' },
                        { label: 'Nonaktif', value: inactiveCount, icon: 'x-circle' },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-taupe/25 bg-ivory-light p-5 shadow-card"
                        >
                            <div>
                                <p className="text-xs text-taupe">{item.label}</p>
                                <p className="mt-1 font-serif text-3xl text-espresso">
                                    {item.value}
                                </p>
                            </div>
                            <Icon name={item.icon} className="h-6 w-6 text-gold" />
                        </div>
                    ))}
                </section>

                <section className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                    <SearchBar
                        id="admin-member-search"
                        value={query}
                        onValueChange={setQuery}
                        onSearch={(search) => {
                            setQuery(search);
                            runFilter({
                                search,
                                district: districtFilter,
                                status: statusFilter,
                            });
                        }}
                        onReset={resetFilters}
                        placeholder="Cari nama atau kecamatan di Jambi..."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-member-district-filter"
                            name="districtFilter"
                            label="Filter kecamatan"
                            as="select"
                            options={districtFilters}
                            value={districtFilter}
                            onChange={(changeEvent) => {
                                setDistrictFilter(changeEvent.target.value);
                                runFilter({
                                    search: query,
                                    district: changeEvent.target.value,
                                    status: statusFilter,
                                });
                            }}
                        />
                        <FormField
                            id="admin-member-status-filter"
                            name="statusFilter"
                            label="Filter status keaktifan"
                            as="select"
                            options={STATUS_FILTERS}
                            value={statusFilter}
                            onChange={(changeEvent) => {
                                setStatusFilter(changeEvent.target.value);
                                runFilter({
                                    search: query,
                                    district: districtFilter,
                                    status: changeEvent.target.value,
                                });
                            }}
                        />
                    </div>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Daftar anggota
                        </h2>
                        <span className="text-xs text-taupe">
                            {memberList.length} anggota
                        </span>
                    </div>

                    {memberList.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-taupe/40 bg-ivory-light p-10 text-center text-sm text-taupe">
                            Tidak ada anggota yang cocok dengan pencarian ini.
                        </div>
                    ) : (
                        <div className="grid gap-4 xl:grid-cols-2">
                            {memberList.map((member) => (
                                <article
                                    key={member.id}
                                    className="flex flex-col gap-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card"
                                >
                                    <div className="flex items-start gap-4">
                                        <Avatar name={member.name} size="lg" />
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h3 className="font-serif text-xl font-semibold text-espresso">
                                                    {member.name}
                                                </h3>
                                                <Badge
                                                    variant={
                                                        member.status === 'Aktif'
                                                            ? 'success'
                                                            : 'danger'
                                                    }
                                                >
                                                    {member.status}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-mocha/80">
                                                Bergabung {member.joinedAt}
                                            </p>
                                            <p className="flex items-center gap-2 text-xs text-taupe">
                                                <Icon
                                                    name="map-pin"
                                                    className="h-3.5 w-3.5 text-gold"
                                                />
                                                {member.district}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-2 text-xs text-mocha/85">
                                        <p className="flex items-center gap-2">
                                            <Icon name="user" className="h-4 w-4 text-gold" />
                                            {member.email}
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <Icon name="clipboard" className="h-4 w-4 text-gold" />
                                            {member.whatsapp}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between rounded-2xl bg-sand/35 px-4 py-3 text-xs">
                                        <span className="text-mocha/80">Kajian diikuti</span>
                                        <span className="font-semibold text-espresso">
                                            {member.eventsAttended} kegiatan
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-2 border-t border-sand/70 pt-4">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setSelectedMemberId(member.id)}
                                        >
                                            <Icon name="eye" className="h-3.5 w-3.5" />
                                            Lihat detail
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => toggleStatus(member)}
                                        >
                                            <Icon
                                                name={
                                                    member.status === 'Aktif'
                                                        ? 'x-circle'
                                                        : 'check-circle'
                                                }
                                                className="h-3.5 w-3.5"
                                            />
                                            {member.status === 'Aktif'
                                                ? 'Nonaktifkan'
                                                : 'Aktifkan'}
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <Modal
                open={Boolean(selectedMember)}
                onClose={() => setSelectedMemberId(null)}
                title="Detail anggota"
                subtitle="Ringkasan profil dan keaktifan anggota komunitas."
                size="md"
                footer={
                    <>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedMemberId(null)}
                        >
                            Tutup
                        </Button>
                        {selectedMember && (
                            <Button
                                variant="gold"
                                size="sm"
                                onClick={() => toggleStatus(selectedMember)}
                            >
                                {selectedMember.status === 'Aktif'
                                    ? 'Nonaktifkan'
                                    : 'Aktifkan'}
                            </Button>
                        )}
                    </>
                }
            >
                {selectedMember && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 rounded-2xl bg-espresso p-5 text-ivory">
                            <Avatar name={selectedMember.name} size="lg" />
                            <div className="min-w-0">
                                <h3 className="font-serif text-xl">
                                    {selectedMember.name}
                                </h3>
                                <p className="mt-1 text-xs text-ivory/70">
                                    Bergabung {selectedMember.joinedAt}
                                </p>
                            </div>
                            <div className="ml-auto">
                                <Badge
                                    variant={
                                        selectedMember.status === 'Aktif'
                                            ? 'success'
                                            : 'danger'
                                    }
                                >
                                    {selectedMember.status}
                                </Badge>
                            </div>
                        </div>

                        <dl className="grid gap-4 text-sm sm:grid-cols-2">
                            {[
                                { label: 'Email', value: selectedMember.email, icon: 'user' },
                                {
                                    label: 'WhatsApp',
                                    value: selectedMember.whatsapp,
                                    icon: 'clipboard',
                                },
                                {
                                    label: 'Domisili',
                                    value: selectedMember.district,
                                    icon: 'map-pin',
                                },
                                {
                                    label: 'Kajian diikuti',
                                    value: `${selectedMember.eventsAttended} kegiatan`,
                                    icon: 'calendar',
                                },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-sand/70 bg-ivory p-4"
                                >
                                    <dt className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-taupe">
                                        <Icon name={item.icon} className="h-3.5 w-3.5 text-gold" />
                                        {item.label}
                                    </dt>
                                    <dd className="mt-2 break-words text-sm text-espresso">
                                        {item.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        <div className="rounded-2xl border border-sand/70 bg-ivory p-4">
                            <p className="text-[11px] uppercase tracking-[0.12em] text-taupe">
                                Tujuan bertumbuh
                            </p>
                            <p className="mt-2 text-sm leading-relaxed text-mocha/90">
                                {selectedMember.growthGoal}
                            </p>
                        </div>

                        <p className="text-xs text-taupe">
                            Catatan jurnal pribadi anggota sengaja tidak ditampilkan di panel
                            admin.
                        </p>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}
