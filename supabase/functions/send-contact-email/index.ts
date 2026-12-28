import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { escapeHtml, renderEmail } from "../_shared/email-shell-classic.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const APP_BASE_URL = Deno.env.get("APP_BASE_URL") ?? "https://nesral.cloud";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ContactEmailRequest {
  type: 'contact' | 'service';
  name: string;
  email: string;
  subject?: string;
  message?: string;
  projectDetails?: string;
  attachmentUrl?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, name, email, subject, message, projectDetails, attachmentUrl }: ContactEmailRequest = await req.json();

    console.log("Received email request:", { type, name, email, subject: subject || 'N/A' });

    let emailSubject = "";
    let emailContent = "";
    let confirmationEmail: { subject: string; html: string; text: string } | null = null;

    if (type === 'contact') {
      const cleanName = String(name ?? '').trim().slice(0, 160);
      const cleanEmail = String(email ?? '').trim().slice(0, 254);
      const cleanSubject = String(subject ?? '').trim().slice(0, 160);
      const cleanMessage = String(message ?? '').slice(0, 10000);
      if (
        !cleanName ||
        !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(cleanEmail) ||
        !cleanSubject ||
        !cleanMessage.trim()
      ) {
        return new Response(JSON.stringify({ error: "Please provide a name, valid email, subject, and message." }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const replySubject = encodeURIComponent(`Re: ${cleanSubject || 'Your message'}`);

      emailSubject = `New Contact Message: ${cleanSubject || 'No subject'}`;
      emailContent = renderEmail({
        baseUrl: APP_BASE_URL,
        title: 'New Contact Message',
        tone: 'neutral',
        art: 'violet',
        heading: 'New Contact',
        statusLine: 'Message Received',
        bodyHtml: '<p style="margin:0">A new message has arrived through your portfolio contact form.</p>',
        rows: [
          { icon: '&#128100;', label: 'Name', valueHtml: escapeHtml(cleanName || 'Not provided') },
          {
            icon: '&#9993;',
            label: 'Email',
            valueHtml: `<a href="mailto:${encodeURIComponent(cleanEmail)}" style="color:#7c3aed;text-decoration:none">${escapeHtml(cleanEmail || 'Not provided')}</a>`,
          },
          { icon: '&#128196;', label: 'Subject', valueHtml: escapeHtml(cleanSubject || 'No subject') },
        ],
        noteHtml: escapeHtml(cleanMessage || 'No message provided').replace(/\r\n|\r|\n/g, '<br/>'),
        noteIcon: '&#128172;',
        button: {
          href: `mailto:${encodeURIComponent(cleanEmail)}?subject=${replySubject}`,
          label: 'Reply to Message',
        },
        footerNote: 'Thank you for connecting with Nesral!',
        disclaimer: `You received this because someone used the contact form on ${APP_BASE_URL}.`,
      });

      const greetingName = escapeHtml(cleanName);
      const escapedSubject = escapeHtml(cleanSubject);
      confirmationEmail = {
        subject: "Thanks for contacting Nesral — I received your message",
        html: renderEmail({
          baseUrl: APP_BASE_URL,
          title: "Message Received",
          tone: 'neutral',
          art: 'violet',
          heading: 'Thank you for reaching out,',
          statusLine: `${greetingName}! &#127881;`,
          greeting: greetingName,
          bodyHtml: `
            <p style="margin:0 0 12px 0">I've received your message about <strong style="color:#7c3aed">${escapedSubject}</strong>.</p>
            <p style="margin:0">I'll review it and get back to you as soon as possible.</p>
          `,
          noteHtml: 'If you would like to add anything, you can reply directly to this email.',
          noteIcon: '&#128172;',
          footerNote: 'Thank you for connecting with Nesral!',
          disclaimer: `You received this because you sent a message through ${APP_BASE_URL}.`,
        }),
        text: `Hi ${cleanName},\n\nThank you for contacting Nesral. I've received your message about "${cleanSubject}" and will get back to you as soon as possible.\n\nIf you'd like to add anything, you can reply directly to this email.\n\nBest regards,\nNesral Team`,
      };
    } else if (type === 'service') {
      emailSubject = `Service Request from ${name}`;
      emailContent = `
        <h2>New Service Request</h2>
        <h3>Client Details:</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        
        <h3>Project Details:</h3>
        <p style="white-space: pre-wrap; background: #f5f5f5; padding: 15px; border-radius: 5px;">${projectDetails}</p>
        
        ${attachmentUrl ? `<h3>Attachment:</h3><p><a href="${attachmentUrl}" target="_blank">View Attachment</a></p>` : ''}
        
        <hr style="margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">This request was sent from your portfolio services form on nesral.cloud</p>
      `;
    }

    const emailTasks: Promise<any>[] = [resend.emails.send({
      from: "Nesral <hello@nesral.cloud>",
      to: ["kirklarsenc@gmail.com"],
      subject: emailSubject,
      html: emailContent,
      replyTo: email,
    })];

    if (confirmationEmail) {
      emailTasks.push(resend.emails.send({
        from: "Nesral <hello@nesral.cloud>",
        to: [String(email).trim()],
        subject: confirmationEmail.subject,
        html: confirmationEmail.html,
        text: confirmationEmail.text,
        replyTo: "nesralart@gmail.com",
        headers: {
          "Auto-Submitted": "auto-generated",
          "X-Auto-Response-Suppress": "All",
          "Precedence": "transactional",
        },
        tags: [
          { name: "category", value: "transactional" },
          { name: "event", value: "contact-confirmation" },
        ],
      }));
    }

    const [notificationResponse, confirmationResponse] = await Promise.all(emailTasks);
    const notificationSent = !notificationResponse.error;
    const confirmationSent = confirmationEmail ? !confirmationResponse?.error : null;

    if (!notificationSent || confirmationSent === false) {
      console.error("Contact email delivery failed:", {
        notificationError: notificationResponse.error?.message,
        confirmationError: confirmationResponse?.error?.message,
      });
      return new Response(JSON.stringify({
        error: "One or more emails could not be sent.",
        notificationSent,
        confirmationSent,
      }), {
        status: 502,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("Contact email delivery complete:", { notificationSent, confirmationSent });

    return new Response(JSON.stringify({ success: true, notificationSent, confirmationSent }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-contact-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);