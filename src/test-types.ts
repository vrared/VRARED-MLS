// Test file to verify types export correctly
import type { Member, Project, PropertyListing } from './types';

const testMember: Member = {
    _id: 'test',
    name: 'Test',
    category: 'Developer',
    status: 'Verified',
    district: 'Ho Municipal'
};

console.log('Types imported successfully!', testMember);

export { };
