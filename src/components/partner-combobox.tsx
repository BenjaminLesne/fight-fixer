import { useState } from 'react'
import { Check, ChevronsUpDown, Plus, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Badge } from '#/components/ui/badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '#/components/ui/command'

export interface Participant {
  type: 'user' | 'contact'
  id: string
  name: string
}

interface PartnerComboboxProps {
  contacts: Array<{ _id: string; name: string }>
  selected: Participant[]
  onChange: (selected: Participant[]) => void
  onCreateContact: (name: string) => Promise<string>
}

export function PartnerCombobox({
  contacts,
  selected,
  onChange,
  onCreateContact,
}: PartnerComboboxProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)

  const selectedIds = new Set(selected.map((s) => s.id))

  const filteredContacts = contacts.filter(
    (c) => !selectedIds.has(c._id)
  )

  const showCreateOption =
    search.trim().length > 0 &&
    !contacts.some(
      (c) => c.name.toLowerCase() === search.trim().toLowerCase()
    ) &&
    !selected.some(
      (s) => s.name.toLowerCase() === search.trim().toLowerCase()
    )

  const handleSelect = (contact: { _id: string; name: string }) => {
    onChange([
      ...selected,
      { type: 'contact', id: contact._id, name: contact.name },
    ])
    setSearch('')
  }

  const handleCreate = async () => {
    const name = search.trim()
    if (!name) return
    setCreating(true)
    try {
      const contactId = await onCreateContact(name)
      onChange([...selected, { type: 'contact', id: contactId, name }])
      setSearch('')
    } finally {
      setCreating(false)
    }
  }

  const handleRemove = (id: string) => {
    onChange(selected.filter((s) => s.id !== id))
  }

  return (
    <div className="flex flex-col gap-2">
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((p) => (
            <Badge key={p.id} variant="secondary" className="gap-1 pr-1">
              {p.name}
              <button
                type="button"
                onClick={() => handleRemove(p.id)}
                className="ml-0.5 rounded-sm hover:bg-muted-foreground/20 p-0.5"
              >
                <X size={12} />
              </button>
            </Badge>
          ))}
        </div>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="justify-between font-normal"
          >
            {selected.length === 0
              ? 'Select partners...'
              : `${selected.length} selected`}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search or type a name..."
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandEmpty>
                {search.trim() ? 'No contacts found.' : 'Type to search...'}
              </CommandEmpty>
              {filteredContacts.length > 0 && (
                <CommandGroup heading="Contacts">
                  {filteredContacts
                    .filter(
                      (c) =>
                        !search.trim() ||
                        c.name
                          .toLowerCase()
                          .includes(search.trim().toLowerCase())
                    )
                    .map((contact) => (
                      <CommandItem
                        key={contact._id}
                        value={contact.name}
                        onSelect={() => handleSelect(contact)}
                      >
                        <Check
                          className={cn(
                            'mr-2 h-4 w-4',
                            selectedIds.has(contact._id)
                              ? 'opacity-100'
                              : 'opacity-0'
                          )}
                        />
                        {contact.name}
                      </CommandItem>
                    ))}
                </CommandGroup>
              )}
              {showCreateOption && (
                <CommandGroup>
                  <CommandItem
                    onSelect={handleCreate}
                    disabled={creating}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {creating
                      ? 'Creating...'
                      : `Create contact: "${search.trim()}"`}
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
