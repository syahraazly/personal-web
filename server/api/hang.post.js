import { defineEventHandler, getRequestHeader, getRequestIP, readRawBody, setResponseStatus } from 'h3';
import { hangBoothPrint } from '../utils/boothPrint.js';

// POST /api/hang: one booth print from the "Hang it" form.
export default defineEventHandler(async event => {
  const contentLength = getRequestHeader(event, 'content-length') || 0;
  const raw = await readRawBody(event, 'utf8');
  const { status, body } = await hangBoothPrint({
    body: raw || '',
    ip: getRequestIP(event, { xForwardedFor: true }),
    contentLength
  });
  setResponseStatus(event, status);
  return body;
});
