import type { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';
import {
    BsChatSquareText,
    BsEnvelopeAt,
    BsGeoAlt,
    BsPencil,
    BsPerson,
    BsTools,
    BsWhatsapp,
} from 'react-icons/bs';

import { useTranslation } from '../../i18n';
import { keepInputFocus, truncate } from '../../lib/utils';
import { redirectToSection } from '../../quotationStore';
import { REPAIR_OPTIONS } from './repairOptions';

function SummaryCard(props: {
    icon: ReactNode;
    title: string;
    step: number;
    wide?: boolean;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    return (
        <section
            className={`card card-border bg-base-100 border-primary shadow-lg ${props.wide ? "lg:col-span-2" : ""}`}>
            <div className="card-body p-4 gap-3">
                <div className="flex items-center gap-3">
                    <span className="text-2xl text-secondary shrink-0">
                        {props.icon}
                    </span>
                    <h3 className="card-title text-lg sm:text-xl grow min-w-0 break-words">{props.title}</h3>
                    <button
                        type="button"
                        className="btn btn-ghost btn-circle shrink-0 text-xl"
                        aria-label={`${t("button.edit")}: ${props.title}`}
                        title={t("button.edit")}
                        onClick={() => redirectToSection(props.step)}>
                        <BsPencil />
                    </button>
                </div>
                {props.children}
            </div>
        </section>
    );
}

function Field(props: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1">
            <dt className="text-sm uppercase tracking-wide opacity-60">
                {props.label}
            </dt>
            <dd className="font-medium break-words">{props.children}</dd>
        </div>
    );
}

/** Limit for the picked services and the message together. The form data keeps the full message. */
const REPAIR_TEXT_MAX_LENGTH = 200;

const CONTACT_METHODS = [
    { name: "contactWhatsapp", label: "WhatsApp", icon: <BsWhatsapp /> },
    { name: "contactEmail", label: "Email", icon: <BsEnvelopeAt /> },
    { name: "contactSms", label: "SMS", icon: <BsChatSquareText /> },
] as const;

export default function Summary() {
    const { getValues } = useFormContext();
    const { t, language } = useTranslation();

    const repairText = [
        ...REPAIR_OPTIONS.filter((o) => getValues(o.name)).map((o) => t(o.label)),
        getValues("additionalInfo")?.trim(),
    ]
        .filter(Boolean)
        .join(", ");
    const contactMethods = CONTACT_METHODS.filter((m) => getValues(m.name));

    return (
        <>
            <div className="flex flex-col gap-3 mt-4 lg:grid lg:grid-cols-2 lg:gap-4">
                <SummaryCard icon={<BsPerson />} title={t("summary.contact")} step={1} wide>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field label={t("summary.name")}>
                            {getValues("firstName")} {getValues("lastName")}
                        </Field>
                        <Field label={t("summary.phone")}>{getValues("phoneNumber")}</Field>
                        <Field label={t("summary.email")}>{getValues("email")}</Field>
                        <Field label={t("summary.preferred")}>
                            <span className="flex flex-wrap gap-2">
                                {contactMethods.map((m) => (
                                    <span
                                        key={m.name}
                                        className="badge badge-secondary badge-lg gap-1">
                                        {m.icon}
                                        {m.label}
                                    </span>
                                ))}
                            </span>
                        </Field>
                    </dl>
                </SummaryCard>
                <SummaryCard icon={<BsTools />} title={t("summary.repair")} step={2}>
                    <p className="font-medium break-words">{truncate(repairText, REPAIR_TEXT_MAX_LENGTH)}</p>
                </SummaryCard>
                <SummaryCard
                    icon={<BsGeoAlt />}
                    title={t("summary.location")}
                    step={3}>
                    <address className="not-italic font-medium">
                        {getValues("streetName")}
                        {getValues("apartmentNumber") &&
                            `, ${t("location.apartmentShort")} ${getValues("apartmentNumber")}`}
                        <br />
                        {getValues("zipCode")} {getValues("city")}
                        <br />
                        {new Intl.DisplayNames([language], { type: "region" }).of(
                            getValues("country"),
                        )}
                    </address>
                </SummaryCard>
            </div>
            <div className="sticky-footer" onMouseDown={keepInputFocus}>
                <div className="divider" />
                <div className="grid grid-cols-2 gap-4">
                    <input
                        type="button"
                        className="btn btn-lg rounded-3xl shadow-lg font-bold px-2 text-sm sm:text-base btn-ghost border-primary"
                        value={t("button.previous")}
                        onClick={() => {
                            redirectToSection(3);
                        }}
                    />
                    <input
                        type="submit"
                        className="btn btn-lg rounded-3xl shadow-lg font-bold px-2 text-sm sm:text-base btn-secondary"
                        value={t("button.submit")}
                    />
                </div>
            </div>
        </>
    );
}
