import { mergePartialRecordIntoRecord } from '@/object-record/record-store/utils/mergePartialRecordIntoRecord';

describe('mergePartialRecordIntoRecord', () => {
  it('keeps nested relation fields the partial record did not load', () => {
    const currentRecord = {
      id: 'company-1',
      __typename: 'Company',
      name: 'Acme',
      people: [
        {
          id: 'person-1',
          __typename: 'Person',
          name: { firstName: 'Ada', lastName: 'Lovelace' },
          emails: {
            primaryEmail: 'ada@example.com',
            additionalEmails: [],
          },
          linkedinLink: {
            primaryLinkUrl: 'https://linkedin.com/in/ada',
          },
        },
      ],
    };

    const mergedRecord = mergePartialRecordIntoRecord({
      currentRecord,
      partialRecord: {
        id: 'company-1',
        __typename: 'Company',
        name: 'Acme Inc',
        people: [
          {
            id: 'person-1',
            __typename: 'Person',
            name: { firstName: 'Ada', lastName: 'Lovelace' },
          },
        ],
      },
    });

    expect(mergedRecord).toEqual({
      ...currentRecord,
      name: 'Acme Inc',
    });
  });

  it('lets the partial record decide which related records exist', () => {
    const mergedRecord = mergePartialRecordIntoRecord({
      currentRecord: {
        id: 'company-1',
        __typename: 'Company',
        people: [
          {
            id: 'person-1',
            __typename: 'Person',
            emails: { primaryEmail: 'a@example.com' },
          },
          {
            id: 'person-2',
            __typename: 'Person',
            emails: { primaryEmail: 'b@example.com' },
          },
        ],
      },
      partialRecord: {
        id: 'company-1',
        people: [{ id: 'person-2', __typename: 'Person' }],
      },
    });

    expect(mergedRecord.people).toEqual([
      {
        id: 'person-2',
        __typename: 'Person',
        emails: { primaryEmail: 'b@example.com' },
      },
    ]);
  });

  it('keeps explicit nulls and replaces non-record arrays', () => {
    const mergedRecord = mergePartialRecordIntoRecord({
      currentRecord: {
        id: 'person-1',
        __typename: 'Person',
        emails: {
          primaryEmail: 'ada@example.com',
          additionalEmails: ['a@example.com'],
        },
        tags: ['old'],
      },
      partialRecord: {
        id: 'person-1',
        emails: null,
        tags: ['new'],
      },
    });

    expect(mergedRecord.emails).toBeNull();
    expect(mergedRecord.tags).toEqual(['new']);
  });
});
